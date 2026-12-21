# Update imports in web app
$webFiles = Get-ChildItem -Recurse d:\TechQuest\apps\web\src -Filter '*.tsx'
foreach ($file in $webFiles) {
    $content = Get-Content $file.FullName -Raw
    $newContent = $content -replace "from '@components/ui/", "from '@techquest/ui/"
    $newContent = $newContent -replace "from '@/components/ui/", "from '@techquest/ui/"
    $newContent = $newContent -replace "from '@components/ui';", "from '@techquest/ui';"
    $newContent = $newContent -replace "from '@/components/ui';", "from '@techquest/ui';"
    if ($content -ne $newContent) {
        Set-Content $file.FullName $newContent
        Write-Host "Updated: $($file.FullName)"
    }
}

# Update imports in desktop app
$desktopFiles = Get-ChildItem -Recurse d:\TechQuest\apps\desktop\src -Filter '*.tsx'
foreach ($file in $desktopFiles) {
    $content = Get-Content $file.FullName -Raw
    $newContent = $content -replace "from '@components/ui/", "from '@techquest/ui/"
    $newContent = $newContent -replace "from '@/components/ui/", "from '@techquest/ui/"
    $newContent = $newContent -replace "from '@components/ui';", "from '@techquest/ui';"
    $newContent = $newContent -replace "from '@/components/ui';", "from '@techquest/ui';"
    if ($content -ne $newContent) {
        Set-Content $file.FullName $newContent
        Write-Host "Updated: $($file.FullName)"
    }
}

# Update imports in mobile app
$mobileFiles = Get-ChildItem -Recurse d:\TechQuest\apps\mobile\src -Filter '*.tsx'
foreach ($file in $mobileFiles) {
    $content = Get-Content $file.FullName -Raw
    $newContent = $content -replace "from '@components/ui/", "from '@techquest/ui/"
    $newContent = $newContent -replace "from '@/components/ui/", "from '@techquest/ui/"
    $newContent = $newContent -replace "from '@components/ui';", "from '@techquest/ui';"
    $newContent = $newContent -replace "from '@/components/ui';", "from '@techquest/ui';"
    if ($content -ne $newContent) {
        Set-Content $file.FullName $newContent
        Write-Host "Updated: $($file.FullName)"
    }
}

# Also check for any remaining imports in components folder
$componentFiles = Get-ChildItem -Recurse d:\TechQuest\apps\web\src\components -Filter '*.tsx'
foreach ($file in $componentFiles) {
    $content = Get-Content $file.FullName -Raw
    $newContent = $content -replace "from '@components/ui/", "from '@techquest/ui/"
    $newContent = $newContent -replace "from '@/components/ui/", "from '@techquest/ui/"
    $newContent = $newContent -replace "from '@components/ui';", "from '@techquest/ui';"
    $newContent = $newContent -replace "from '@/components/ui';", "from '@techquest/ui';"
    if ($content -ne $newContent) {
        Set-Content $file.FullName $newContent
        Write-Host "Updated: $($file.FullName)"
    }
}

$desktopComponentFiles = Get-ChildItem -Recurse d:\TechQuest\apps\desktop\src\components -Filter '*.tsx'
foreach ($file in $desktopComponentFiles) {
    $content = Get-Content $file.FullName -Raw
    $newContent = $content -replace "from '@components/ui/", "from '@techquest/ui/"
    $newContent = $newContent -replace "from '@/components/ui/", "from '@techquest/ui/"
    $newContent = $newContent -replace "from '@components/ui';", "from '@techquest/ui';"
    $newContent = $newContent -replace "from '@/components/ui';", "from '@techquest/ui';"
    if ($content -ne $newContent) {
        Set-Content $file.FullName $newContent
        Write-Host "Updated: $($file.FullName)"
    }
}

$mobileComponentFiles = Get-ChildItem -Recurse d:\TechQuest\apps\mobile\src\components -Filter '*.tsx'
foreach ($file in $mobileComponentFiles) {
    $content = Get-Content $file.FullName -Raw
    $newContent = $content -replace "from '@components/ui/", "from '@techquest/ui/"
    $newContent = $newContent -replace "from '@/components/ui/", "from '@techquest/ui/"
    $newContent = $newContent -replace "from '@components/ui';", "from '@techquest/ui';"
    $newContent = $newContent -replace "from '@/components/ui';", "from '@techquest/ui';"
    if ($content -ne $newContent) {
        Set-Content $file.FullName $newContent
        Write-Host "Updated: $($file.FullName)"
    }
}

Write-Host "Done!"