<#
  테마2 짝 그림: 바꿀 곳 계획 만들기
  gemini-specs.mjs 목록으로 작업 파일(public/puzzles/theme2_NN.json)과
  상자 그림(work/preview/theme2_NN_boxes.png)을 만들고,
  여러 장을 세로로 붙인 확인용 그림(work/preview/check_NN_NN.png)을 만든다.

  사용법: npm run gemini-plan -- 05,06,07
#>
param([Parameter(Mandatory = $true, Position = 0)][string]$List)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$nums = @($List -split '[,\s]+' | Where-Object { $_ } | ForEach-Object { ($_ -replace '^theme2_', '').PadLeft(2, '0') })

node (Join-Path $PSScriptRoot 'gemini-make-json.mjs') @nums
if ($LASTEXITCODE -ne 0) { exit 1 }
foreach ($n in $nums) {
  powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'make-pair.ps1') "theme2_$n" boxes | Out-Null
  if ($LASTEXITCODE -ne 0) { throw "theme2_$n 상자 그림을 만들지 못했어요" }
}

Add-Type -AssemblyName System.Drawing
$imgs = @($nums | ForEach-Object { New-Object System.Drawing.Bitmap (Join-Path $root "work\preview\theme2_${_}_boxes.png") })
$W = 1000
$hs = @($imgs | ForEach-Object { [int]($W * $_.Height / $_.Width) })
$total = ($hs | Measure-Object -Sum).Sum + 8 * $imgs.Count
$bmp = New-Object System.Drawing.Bitmap $W, $total
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.Clear([System.Drawing.Color]::White)
$font = New-Object System.Drawing.Font 'Arial', 18, ([System.Drawing.FontStyle]::Bold)
$y = 0
for ($i = 0; $i -lt $imgs.Count; $i++) {
  $g.DrawImage($imgs[$i], 0, $y, $W, $hs[$i])
  $g.DrawString($nums[$i], $font, [System.Drawing.Brushes]::Yellow, 4, $y + 4)
  $y += $hs[$i] + 8
}
$out = Join-Path $root "work\preview\check_$($nums -join '_').png"
$bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose(); $imgs | ForEach-Object { $_.Dispose() }
Write-Host "확인용 그림: $out"
