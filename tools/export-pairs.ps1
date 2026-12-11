# 합성이 끝난 짝 그림(public/puzzles/<ID>.json)을 게임이 읽는 데이터(src/data/pairPuzzles.json)로 내보낸다.
# 사용법: npm run export-pairs
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$out = New-Object System.Collections.ArrayList
$skipped = @()

# 작업 파일의 "바꿀 것" 문장을 정답 보기에서 아이에게 보여줄 말로 바꾼다
function Get-KidText($c) {
  $s = ($c.change -replace '\s*\([^)]*\)\s*$', '').Trim()
  if ($s -match '요!?( \(.*\))?$' -or $s -match '→|➔') { return $c.change }
  if ($s -match '없애') { return "사라졌어요!" }
  if ($s -match '로$') { return "$s 바꿨어요!" }
  if ($s -match '더하기|앉히기|담기') { return "새로 생겼어요!" }
  return "달라졌어요!"
}

$ids = Get-Content "$root\public\puzzles\index.json" -Raw -Encoding UTF8 | ConvertFrom-Json
foreach ($id in $ids) {
  if ($id -notmatch '^theme(\d)_(\d{2})(_diff)?$') { continue }
  $themeNo = [int]$Matches[1]; $round = [int]$Matches[2]
  # color = 틀린색찾기, picture = 틀린그림찾기 (테마1 diff 그림, 테마2 그림)
  $kind = if ($themeNo -eq 1 -and -not $Matches[3]) { 'color' } else { 'picture' }
  $p = Get-Content "$root\public\puzzles\$id.json" -Raw -Encoding UTF8 | ConvertFrom-Json
  if ($p.status -notin 'approved', 'composed', 'verified') { $skipped += "$id (아직 $($p.status))"; continue }
  $checkPath = "$root\public\puzzles\$id.check.json"
  $a = "$root\public\$($p.imageA)"; $b = "$root\public\$($p.imageB)"
  if (-not (Test-Path $checkPath) -or -not (Test-Path $a) -or -not (Test-Path $b)) { $skipped += "$id (짝 그림 없음)"; continue }
  $check = Get-Content $checkPath -Raw -Encoding UTF8 | ConvertFrom-Json
  if ($check.outsideChangedPixels -ne 0) { $skipped += "$id (상자 밖이 바뀜)"; continue }
  $w, $h = $check.size.Split('x') | ForEach-Object { [int]$_ }

  $diffs = @($p.changes | ForEach-Object {
    [ordered]@{ x = $_.box.x; y = $_.box.y; w = $_.box.w; h = $_.box.h; description = (Get-KidText $_) }
  })
  [void]$out.Add([ordered]@{
    id = $id
    theme = $p.theme
    kind = $kind
    overallRound = $round
    title = $p.title
    imageA = "/$($p.imageA)"
    imageB = "/$($p.imageB)"
    width = $w
    height = $h
    differences = $diffs
  })
}

New-Item -ItemType Directory -Force "$root\src\data" | Out-Null
$json = ConvertTo-Json @($out) -Depth 6
[System.IO.File]::WriteAllText("$root\src\data\pairPuzzles.json", $json, (New-Object System.Text.UTF8Encoding $false))
"내보낸 퍼즐: $($out.Count)개 → src/data/pairPuzzles.json"
if ($skipped.Count) { "건너뜀: $($skipped -join ', ')" }
