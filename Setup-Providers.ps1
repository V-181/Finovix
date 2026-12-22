param([switch]$CheckOnly)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()
$form = New-Object Windows.Forms.Form
$form.Text = 'FINOVIX AI - Local provider setup'
$form.ClientSize = New-Object Drawing.Size(540,355)
$form.StartPosition = 'CenterScreen'
$form.Font = New-Object Drawing.Font('Segoe UI',10)
$form.FormBorderStyle = 'FixedDialog'
$form.MaximizeBox = $false
function New-SetupControl($kind,$label,$y,$height=28) {
  $c = New-Object "Windows.Forms.$kind"
  $c.Text = $label
  $c.SetBounds(18,$y,500,$height)
  $form.Controls.Add($c)
  return $c
}
$info = New-SetupControl Label 'Get your keys from the official sites, then paste them below.' 14
$market = New-SetupControl LinkLabel 'Get EODHD API token (limited free access)' 46
$market.Add_LinkClicked({Start-Process 'https://eodhd.com/register'})
$stock = New-SetupControl TextBox '' 74
$news = New-SetupControl LinkLabel 'Get NewsAPI key (free development news is delayed 24 hours)' 110
$news.Add_LinkClicked({Start-Process 'https://newsapi.org/register'})
$feed = New-SetupControl TextBox '' 139
$stock.UseSystemPasswordChar = $feed.UseSystemPasswordChar = $true
$save = New-SetupControl CheckBox 'Remember encrypted keys for this Windows user on this PC' 175
$path = Join-Path $PSScriptRoot '.env.providers.xml'
if(Test-Path -LiteralPath $path){
  try {
    $saved = Import-Clixml -LiteralPath $path
    $stock.Text = $saved[0].GetNetworkCredential().Password
    $feed.Text = $saved[1].GetNetworkCredential().Password
    $save.Checked = $true
  } catch { $info.Text = 'Saved keys unavailable. Enter both keys again.' }
}
$go = New-SetupControl Button 'Verify both keys and start FINOVIX' 212 38
$status = New-SetupControl Label 'Keys go only to their respective services and the local server. Leave Remember unchecked for this session only.' 265 80
function Test-ProviderAccess($url,$headers) {
  try {
    $null = Invoke-WebRequest -Uri $url -Headers $headers -UseBasicParsing -MaximumRedirection 0 -TimeoutSec 15 -ErrorAction Stop
    return 'OK'
  } catch {
    if($_.Exception.Response) {return ('HTTP ' + [int]$_.Exception.Response.StatusCode)}
    return 'connection failed'
  }
}
$go.Add_Click({
  $go.Enabled=$false
  try {
    $a=$stock.Text.Trim()
    $b=$feed.Text.Trim()
    if($a -notmatch '^[a-zA-Z0-9._-]{8,150}$' -or $b -notmatch '^[a-zA-Z0-9_-]{8,150}$'){
      $status.Text='Enter both API keys without quotes or variable names.'
      return
    }
    $status.Text='Checking provider access...'
    $form.Refresh()
    $ma=Test-ProviderAccess ('https://eodhd.com/api/user?api_token='+$a) @{}
    $na=Test-ProviderAccess 'https://newsapi.org/v2/everything?q=startup&pageSize=1' @{'X-Api-Key'=$b}
    $status.Text="EODHD $ma / NewsAPI $na"
    if($ma -ne 'OK' -or $na -ne 'OK'){return}
    if($save.Checked){
      $credentials = @([pscredential]::new('EODHD',(ConvertTo-SecureString $a -AsPlainText -Force)),[pscredential]::new('NewsAPI',(ConvertTo-SecureString $b -AsPlainText -Force)))
      Export-Clixml -InputObject $credentials -LiteralPath $path
    }
    $port=3077
    $busy=[Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners().Port
    while($busy -contains $port){$port++}
    $env:EODHD_API_KEY=$a
    $env:NEWSAPI_KEY=$b
    $env:HOST='127.0.0.1'
    $env:PORT="$port"
    $env:COOKIE_SECURE='false'
    $node=Start-Process -FilePath (Get-Command node.exe).Source -WorkingDirectory $PSScriptRoot -ArgumentList '--env-file=.env','--experimental-strip-types','server.ts' -WindowStyle Hidden -PassThru
    $env:EODHD_API_KEY=$null
    $env:NEWSAPI_KEY=$null
    $status.Text='Both keys accepted. Connecting to Atlas...'
    $form.Refresh()
    $base="http://127.0.0.1:$port"
    for($i=0;$i -lt 20;$i++){
      Start-Sleep -Milliseconds 750
      if($node.HasExited){break}
      if((Test-ProviderAccess "$base/login.html" @{}) -eq 'OK'){
        $status.Text="Both keys accepted. FINOVIX is running at $base. You can close this window."
        $go.Text='Started'
        Start-Process "$base/#6"
        return
      }
    }
    $status.Text='Both keys accepted. Server startup failed. Check Atlas connectivity.'
  } catch { $status.Text='Setup failed. Check local file access and Node.js installation.' }
  finally {
    $env:EODHD_API_KEY=$null
    $env:NEWSAPI_KEY=$null
    $go.Enabled=($go.Text -ne 'Started')
  }
})
if(!$CheckOnly){[void]$form.ShowDialog()}
$form.Dispose()

