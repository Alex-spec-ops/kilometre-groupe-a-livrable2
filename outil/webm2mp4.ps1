param([string]$Entree, [string]$Sortie, [int]$Largeur = 960, [int]$Hauteur = 540, [int]$Debit = 700000, [int]$AudioDebit = 64000)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$null = [Windows.Media.Transcoding.MediaTranscoder, Windows.Media.Transcoding, ContentType = WindowsRuntime]
$null = [Windows.Media.MediaProperties.MediaEncodingProfile, Windows.Media.MediaProperties, ContentType = WindowsRuntime]
$m = [System.WindowsRuntimeSystemExtensions].GetMethods()
$asTaskOp = ($m | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$asTaskAct = ($m | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress`1' })[0]
function Wait-Op($op, [Type]$t) { $task = $asTaskOp.MakeGenericMethod($t).Invoke($null, @($op)); $task.Wait(-1) | Out-Null; $task.Result }
$src = Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($Entree)) ([Windows.Storage.StorageFile])
$dir = Wait-Op ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync((Split-Path $Sortie))) ([Windows.Storage.StorageFolder])
$dst = Wait-Op ($dir.CreateFileAsync((Split-Path $Sortie -Leaf), [Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
$p = [Windows.Media.MediaProperties.MediaEncodingProfile]::CreateMp4([Windows.Media.MediaProperties.VideoEncodingQuality]::HD720p)
$p.Video.Width = $Largeur; $p.Video.Height = $Hauteur; $p.Video.Bitrate = $Debit
$p.Video.FrameRate.Numerator = 25; $p.Video.FrameRate.Denominator = 1
$p.Audio.Bitrate = [int]$AudioDebit; $p.Audio.ChannelCount = 1
$t = New-Object Windows.Media.Transcoding.MediaTranscoder
$t.HardwareAccelerationEnabled = $true
$prep = Wait-Op ($t.PrepareFileTranscodeAsync($src, $dst, $p)) ([Windows.Media.Transcoding.PrepareTranscodeResult])
if (-not $prep.CanTranscode) { "ECHEC : $($prep.FailureReason)"; exit 1 }
$act = $prep.TranscodeAsync()
$task = $asTaskAct.MakeGenericMethod([double]).Invoke($null, @($act)); $task.Wait(-1) | Out-Null
"$Sortie $((Get-Item $Sortie).Length) octets"
