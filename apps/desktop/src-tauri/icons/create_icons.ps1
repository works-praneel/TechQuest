Add-Type -AssemblyName System.Drawing

$bmp32 = New-Object System.Drawing.Bitmap(32,32)
$g32 = [System.Drawing.Graphics]::FromImage($bmp32)
$g32.Clear([System.Drawing.Color]::FromArgb(0x3B, 0x82, 0xF6))
$bmp32.Save('D:\TechQuest\apps\desktop\src-tauri\icons\32x32.png', [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host '32x32 done'

$bmp128 = New-Object System.Drawing.Bitmap(128,128)
$g128 = [System.Drawing.Graphics]::FromImage($bmp128)
$g128.Clear([System.Drawing.Color]::FromArgb(0x3B, 0x82, 0xF6))
$bmp128.Save('D:\TechQuest\apps\desktop\src-tauri\icons\128x128.png', [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host '128x128 done'

$bmp256 = New-Object System.Drawing.Bitmap(256,256)
$g256 = [System.Drawing.Graphics]::FromImage($bmp256)
$g256.Clear([System.Drawing.Color]::FromArgb(0x3B, 0x82, 0xF6))
$bmp256.Save('D:\TechQuest\apps\desktop\src-tauri\icons\128x128@2x.png', [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host '128x128@2x done'

$bmpIco = New-Object System.Drawing.Bitmap(256,256)
$gIco = [System.Drawing.Graphics]::FromImage($bmpIco)
$gIco.Clear([System.Drawing.Color]::FromArgb(0x3B, 0x82, 0xF6))
$bmpIco.Save('D:\TechQuest\apps\desktop\src-tauri\icons\icon.ico', [System.Drawing.Imaging.ImageFormat]::Icon)
Write-Host 'icon.ico done'

Write-Host 'All icons created successfully'