Add-Type -AssemblyName System.Drawing
$bmp = [System.Drawing.Bitmap]::FromFile('D:\TechQuest\apps\desktop\src-tauri\icons\128x128.png')
$icon = [System.Drawing.Icon]::FromHandle($bmp.GetHicon())
$stream = [System.IO.File]::Create('D:\TechQuest\apps\desktop\src-tauri\icons\icon.ico')
$icon.Save($stream)
$stream.Close()
$bmp.Dispose()
$icon.Dispose()
Write-Host 'ICO created successfully'