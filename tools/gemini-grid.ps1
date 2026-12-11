<#
  테마2 원본 위에 10% 간격 눈금을 그린 그림을 만든다 (바꿀 곳 위치를 고를 때 보는 용도).
  결과: work/preview/grid/theme2_NN.png (가로 1200픽셀로 줄임)

  사용법: npm run gemini-grid            (theme2 원본 전체)
          npm run gemini-grid -- 05,06   (고른 번호만)
#>
param([Parameter(Position = 0)][string]$List = '')
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $root 'work\preview\grid'
New-Item -ItemType Directory -Force $outDir | Out-Null
$want = @($List -split '[,\s]+' | Where-Object { $_ } | ForEach-Object { [int]($_ -replace '^theme2_', '') })

Add-Type -AssemblyName System.Drawing
Get-ChildItem (Join-Path $root 'public\assets') -Filter 'theme2_*.jpg' | ForEach-Object {
  $n = [int]($_.Name -replace '^theme2_(\d+)_.*$', '$1')
  if ($want.Count -gt 0 -and $want -notcontains $n) { return }
  $img = New-Object System.Drawing.Bitmap $_.FullName
  $W = 1200; $H = [int](1200 * $img.Height / $img.Width)
  $bmp = New-Object System.Drawing.Bitmap $W, $H
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.DrawImage($img, 0, 0, $W, $H)
  $pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(150, 255, 255, 255)), 1
  $font = New-Object System.Drawing.Font 'Arial', 11, ([System.Drawing.FontStyle]::Bold)
  $bg = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(170, 0, 0, 0))
  for ($i = 1; $i -lt 10; $i++) {
    $x = [int]($W * $i / 10); $y = [int]($H * $i / 10)
    $g.DrawLine($pen, $x, 0, $x, $H); $g.DrawLine($pen, 0, $y, $W, $y)
    $g.FillRectangle($bg, $x + 1, 1, 24, 16); $g.DrawString("$($i*10)", $font, [System.Drawing.Brushes]::Yellow, $x + 2, 1)
    $g.FillRectangle($bg, 1, $y + 1, 24, 16); $g.DrawString("$($i*10)", $font, [System.Drawing.Brushes]::Yellow, 2, $y + 1)
  }
  $out = Join-Path $outDir ('theme2_{0:D2}.png' -f $n)
  $bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
  Write-Host ("{0:D2}: {1}x{2} → {3}" -f $n, $img.Width, $img.Height, $out)
  $g.Dispose(); $bmp.Dispose(); $img.Dispose()
}
