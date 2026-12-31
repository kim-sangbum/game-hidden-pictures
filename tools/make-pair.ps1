<#
  틀린 그림 짝 만들기 도구

  사용법 (프로젝트 폴더에서):
    npm run pair -- <그림ID> <모드>

  모드:
    boxes    원본 위에 바꿀 곳 상자를 그려서 work/preview/<ID>_boxes.png 로 저장 (제안 확인용)
    prompt   제미나이에게 보낼 요청문을 만들어 work/prompts/<ID>.txt 로 저장
    detect   원본과 제미나이 그림을 비교해 실제로 바뀐 곳을 찾아 출력
    measure  원본과 고친 그림을 흐리게 만들어 비교해, 상자마다 실제로 바뀐 범위와 그 밖에 바뀐 곳을 출력
    compose  (기본) 정한 상자 부분만 원본에 합성해 짝 그림을 만들고 검사 결과를 저장

  입력: public/puzzles/<ID>.json
  출력: public/assets/pairs/<ID>_a.jpg, <ID>_b.jpg, public/puzzles/<ID>.check.json
#>
param(
  [Parameter(Mandatory = $true, Position = 0)][string]$Id,
  [Parameter(Position = 1)][ValidateSet('compose', 'detect', 'measure', 'boxes', 'prompt')][string]$Mode = 'compose'
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot

Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.Globalization;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;

public class Px {
  public int W, H; public byte[] D; // BGR, 3 bytes per pixel, no padding

  public static Px Load(string path, int w, int h) {
    using (var img0 = new Bitmap(path)) {
      Bitmap img = img0; bool resized = false;
      if (w > 0 && (img0.Width != w || img0.Height != h)) {
        img = new Bitmap(w, h, PixelFormat.Format24bppRgb);
        using (var g = Graphics.FromImage(img)) {
          g.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;
          g.DrawImage(img0, 0, 0, w, h);
        }
        resized = true;
      }
      var p = new Px(); p.W = img.Width; p.H = img.Height; p.D = new byte[p.W * p.H * 3];
      var bd = img.LockBits(new Rectangle(0, 0, p.W, p.H), ImageLockMode.ReadOnly, PixelFormat.Format24bppRgb);
      for (int y = 0; y < p.H; y++) Marshal.Copy(bd.Scan0 + y * bd.Stride, p.D, y * p.W * 3, p.W * 3);
      img.UnlockBits(bd);
      if (resized) img.Dispose();
      return p;
    }
  }

  public Bitmap ToBitmap() {
    var bmp = new Bitmap(W, H, PixelFormat.Format24bppRgb);
    var bd = bmp.LockBits(new Rectangle(0, 0, W, H), ImageLockMode.WriteOnly, PixelFormat.Format24bppRgb);
    for (int y = 0; y < H; y++) Marshal.Copy(D, y * W * 3, bd.Scan0 + y * bd.Stride, W * 3);
    bmp.UnlockBits(bd);
    return bmp;
  }

  public void SaveJpeg(string path, long q) {
    Directory.CreateDirectory(Path.GetDirectoryName(path));
    using (var bmp = ToBitmap()) {
      var enc = Array.Find(ImageCodecInfo.GetImageEncoders(), e => e.MimeType == "image/jpeg");
      var ps = new EncoderParameters(1);
      ps.Param[0] = new EncoderParameter(System.Drawing.Imaging.Encoder.Quality, q);
      bmp.Save(path, enc, ps);
    }
  }

  public int Diff(Px o, int i) {
    return Math.Abs(D[i] - o.D[i]) + Math.Abs(D[i + 1] - o.D[i + 1]) + Math.Abs(D[i + 2] - o.D[i + 2]);
  }
}

public static class Pair {
  static string F(double v) { return v.ToString("0.##", CultureInfo.InvariantCulture); }
  static double Clamp01(double v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }

  // 퍼센트 상자 -> 픽셀 [x0, y0, x1, y1)
  static int[] Rect(int W, int H, double x, double y, double w, double h) {
    int x0 = (int)Math.Round(x * W / 100), y0 = (int)Math.Round(y * H / 100);
    int x1 = (int)Math.Round((x + w) * W / 100), y1 = (int)Math.Round((y + h) * H / 100);
    return new int[] { Math.Max(0, x0), Math.Max(0, y0), Math.Min(W, x1), Math.Min(H, y1) };
  }
  static bool In(int[] r, int x, int y, int m) { return x >= r[0] - m && x < r[2] + m && y >= r[1] - m && y < r[3] + m; }

  public static string ImageSize(string path) {
    using (var img = Image.FromFile(path)) return img.Width + "x" + img.Height;
  }

  public static string Compose(string src, string edited, string outA, string outB,
                               double[] bx, double[] by, double[] bw, double[] bh, long q) {
    var S = Px.Load(src, 0, 0);
    string editedSize = ImageSize(edited);
    var E = Px.Load(edited, S.W, S.H);
    int n = bx.Length; var R = new int[n][];
    for (int k = 0; k < n; k++) R[k] = Rect(S.W, S.H, bx[k], by[k], bw[k], bh[k]);

    // 1) 합성: 상자 안만 제미나이 그림으로, 가장자리는 부드럽게 섞는다
    var B = new Px(); B.W = S.W; B.H = S.H; B.D = (byte[])S.D.Clone();
    for (int k = 0; k < n; k++) {
      var r = R[k];
      double f = Math.Max(2, Math.Min(12, 0.2 * Math.Min(r[2] - r[0], r[3] - r[1])));
      for (int y = r[1]; y < r[3]; y++) for (int x = r[0]; x < r[2]; x++) {
        // 그림의 바깥 테두리에 닿은 쪽은 섞지 않는다 (섞으면 없앤 물건이 그림 끝에 남는다)
        double edge = Math.Min(
          Math.Min(r[0] == 0 ? 1e9 : x - r[0] + 0.5, r[2] == S.W ? 1e9 : r[2] - x - 0.5),
          Math.Min(r[1] == 0 ? 1e9 : y - r[1] + 0.5, r[3] == S.H ? 1e9 : r[3] - y - 0.5));
        double w = Clamp01(edge / f);
        int i = (y * S.W + x) * 3;
        for (int c = 0; c < 3; c++) B.D[i + c] = (byte)Math.Round(B.D[i + c] * (1 - w) + E.D[i + c] * w);
      }
    }
    // 2) 두 그림을 같은 방식으로 저장해야 바뀌지 않은 곳이 픽셀까지 똑같아진다
    S.SaveJpeg(outA, q);
    B.SaveJpeg(outB, q);

    // 3) 저장된 파일로 검사
    var A2 = Px.Load(outA, 0, 0); var B2 = Px.Load(outB, 0, 0);
    const int MARGIN = 16; // JPEG 8x8/16x16 블록 경계 여유
    long outside = 0, noiseSum = 0, noiseCnt = 0;
    var changed = new long[n]; var area = new long[n];
    var spillSum = new double[n]; var spillCnt = new long[n];
    for (int y = 0; y < S.H; y++) for (int x = 0; x < S.W; x++) {
      int i = (y * S.W + x) * 3;
      bool nearAny = false;
      for (int k = 0; k < n; k++) {
        var r = R[k];
        if (In(r, x, y, 0)) { area[k]++; if (A2.Diff(B2, i) > 60) changed[k]++; }
        else if (In(r, x, y, 16) && !In(r, x, y, 4)) { spillSum[k] += S.Diff(E, i); spillCnt[k]++; }
        if (In(r, x, y, MARGIN)) nearAny = true;
      }
      if (!nearAny) {
        if (A2.Diff(B2, i) > 30) outside++;
        noiseSum += S.Diff(E, i); noiseCnt++;
      }
    }

    var sb = new StringBuilder();
    sb.Append("{\n");
    sb.AppendFormat("  \"size\": \"{0}x{1}\",\n", S.W, S.H);
    sb.AppendFormat("  \"editedSize\": \"{0}\",\n", editedSize);
    sb.AppendFormat("  \"outsideChangedPixels\": {0},\n", outside);
    sb.AppendFormat("  \"editedNoise\": {0},\n", F(noiseCnt > 0 ? (double)noiseSum / noiseCnt : 0));
    sb.Append("  \"boxes\": [\n");
    for (int k = 0; k < n; k++) {
      sb.AppendFormat("    {{ \"index\": {0}, \"changedRatio\": {1}, \"spill\": {2} }}{3}\n", k,
        F(area[k] > 0 ? (double)changed[k] / area[k] : 0),
        F(spillCnt[k] > 0 ? spillSum[k] / spillCnt[k] : 0), k < n - 1 ? "," : "");
    }
    sb.Append("  ]\n}");
    return sb.ToString();
  }

  // 원본과 제미나이 그림에서 크게 바뀐 덩어리를 찾아 퍼센트 상자로 돌려준다
  public static string Detect(string src, string edited) {
    var S = Px.Load(src, 0, 0); var E = Px.Load(edited, S.W, S.H);
    const int CS = 8;
    int gw = (S.W + CS - 1) / CS, gh = (S.H + CS - 1) / CS;
    var frac = new double[gw * gh];
    for (int gy = 0; gy < gh; gy++) for (int gx = 0; gx < gw; gx++) {
      int hit = 0, cnt = 0;
      for (int y = gy * CS; y < Math.Min(S.H, gy * CS + CS); y++)
        for (int x = gx * CS; x < Math.Min(S.W, gx * CS + CS); x++) {
          cnt++; if (S.Diff(E, (y * S.W + x) * 3) > 80) hit++;
        }
      frac[gy * gw + gx] = (double)hit / cnt;
    }
    var mark = new bool[gw * gh]; for (int i = 0; i < mark.Length; i++) mark[i] = frac[i] > 0.15;
    var dil = new bool[gw * gh];
    for (int gy = 0; gy < gh; gy++) for (int gx = 0; gx < gw; gx++) {
      bool any = false;
      for (int dy = -1; dy <= 1 && !any; dy++) for (int dx = -1; dx <= 1 && !any; dx++) {
        int nx = gx + dx, ny = gy + dy;
        if (nx >= 0 && ny >= 0 && nx < gw && ny < gh && mark[ny * gw + nx]) any = true;
      }
      dil[gy * gw + gx] = any;
    }
    var seen = new bool[gw * gh]; var found = new List<double[]>();
    for (int s = 0; s < dil.Length; s++) {
      if (!dil[s] || seen[s]) continue;
      var q = new Queue<int>(); q.Enqueue(s); seen[s] = true;
      int minx = gw, miny = gh, maxx = 0, maxy = 0, strong = 0; double sum = 0;
      while (q.Count > 0) {
        int c = q.Dequeue(); int cx = c % gw, cy = c / gw;
        if (mark[c]) { strong++; sum += frac[c]; }
        minx = Math.Min(minx, cx); maxx = Math.Max(maxx, cx); miny = Math.Min(miny, cy); maxy = Math.Max(maxy, cy);
        for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) {
          int nx = cx + dx, ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
          int ni = ny * gw + nx;
          if (dil[ni] && !seen[ni]) { seen[ni] = true; q.Enqueue(ni); }
        }
      }
      if (strong < 4) continue;
      double x0 = Math.Max(0, minx * CS * 100.0 / S.W - 1), y0 = Math.Max(0, miny * CS * 100.0 / S.H - 1);
      double x1 = Math.Min(100, (maxx + 1) * CS * 100.0 / S.W + 1), y1 = Math.Min(100, (maxy + 1) * CS * 100.0 / S.H + 1);
      found.Add(new double[] { x0, y0, x1 - x0, y1 - y0, strong, sum / strong });
    }
    found.Sort((a, b) => b[4].CompareTo(a[4]));
    var sb = new StringBuilder();
    sb.AppendFormat("바뀐 덩어리 {0}개 (큰 순서)\n", found.Count);
    foreach (var f in found)
      sb.AppendFormat("  {{ \"x\": {0}, \"y\": {1}, \"w\": {2}, \"h\": {3} }}   크기 {4}칸, 강도 {5}\n",
        F(f[0]), F(f[1]), F(f[2]), F(f[3]), f[4], F(f[5]));
    return sb.ToString();
  }

  // 가는 선이 조금 어긋난 것은 무시하도록 흐리게 만든 값 (반지름 r 평균)
  static double[] Blur(Px p, int r) {
    int W = p.W, H = p.H; var o = new double[W * H * 3];
    for (int c = 0; c < 3; c++) {
      var I = new long[(W + 1) * (H + 1)];
      for (int y = 0; y < H; y++) { long row = 0; for (int x = 0; x < W; x++) { row += p.D[(y * W + x) * 3 + c]; I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + row; } }
      for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
        int x0 = Math.Max(0, x - r), x1 = Math.Min(W, x + r + 1), y0 = Math.Max(0, y - r), y1 = Math.Min(H, y + r + 1);
        o[(y * W + x) * 3 + c] = (double)(I[y1 * (W + 1) + x1] - I[y0 * (W + 1) + x1] - I[y1 * (W + 1) + x0] + I[y0 * (W + 1) + x0]) / ((x1 - x0) * (y1 - y0));
      }
    }
    return o;
  }

  // 상자마다 이어진 변화 덩어리 전체를 감싸는 범위를 잰다
  public static string Measure(string src, string edited, double[] bx, double[] by, double[] bw, double[] bh, double limit) {
    var S = Px.Load(src, 0, 0); var E = Px.Load(edited, S.W, S.H);
    var a = Blur(S, 3); var b = Blur(E, 3);
    const int CS = 4; int gw = S.W / CS, gh = S.H / CS;
    var m = new bool[gw * gh];
    for (int gy = 0; gy < gh; gy++) for (int gx = 0; gx < gw; gx++) {
      int i = ((gy * CS + 2) * S.W + gx * CS + 2) * 3;
      m[gy * gw + gx] = Math.Abs(a[i] - b[i]) + Math.Abs(a[i + 1] - b[i + 1]) + Math.Abs(a[i + 2] - b[i + 2]) > limit;
    }
    var seen = new bool[gw * gh]; var found = new List<double[]>(); int n = bx.Length;
    var u = new double[n][];
    for (int s = 0; s < m.Length; s++) {
      if (!m[s] || seen[s]) continue;
      var q = new Queue<int>(); q.Enqueue(s); seen[s] = true; int cnt = 0, minx = gw, miny = gh, maxx = 0, maxy = 0; var inBox = new int[n];
      while (q.Count > 0) {
        int c = q.Dequeue(), cx = c % gw, cy = c / gw; cnt++;
        minx = Math.Min(minx, cx); maxx = Math.Max(maxx, cx); miny = Math.Min(miny, cy); maxy = Math.Max(maxy, cy);
        double px = (cx + 0.5) * CS * 100 / S.W, py = (cy + 0.5) * CS * 100 / S.H;
        for (int k = 0; k < n; k++) if (px >= bx[k] && px <= bx[k] + bw[k] && py >= by[k] && py <= by[k] + bh[k]) inBox[k]++;
        for (int dy = -2; dy <= 2; dy++) for (int dx = -2; dx <= 2; dx++) {
          int nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
          int ni = ny * gw + nx; if (m[ni] && !seen[ni]) { seen[ni] = true; q.Enqueue(ni); }
        }
      }
      if (cnt < 5) continue;
      double x0 = minx * CS * 100.0 / S.W, y0 = miny * CS * 100.0 / S.H, x1 = (maxx + 1) * CS * 100.0 / S.W, y1 = (maxy + 1) * CS * 100.0 / S.H;
      bool used = false;
      for (int k = 0; k < n; k++) if (inBox[k] >= 3) {
        used = true;
        if (u[k] == null) u[k] = new double[] { x0, y0, x1, y1, cnt };
        else { u[k][0] = Math.Min(u[k][0], x0); u[k][1] = Math.Min(u[k][1], y0); u[k][2] = Math.Max(u[k][2], x1); u[k][3] = Math.Max(u[k][3], y1); u[k][4] += cnt; }
      }
      if (!used && cnt >= 12) found.Add(new double[] { x0, y0, x1, y1, cnt });
    }
    var sb = new StringBuilder();
    for (int k = 0; k < n; k++) {
      sb.AppendFormat("{0}번 상자 {1},{2},{3},{4} -> ", k + 1, F(bx[k]), F(by[k]), F(bw[k]), F(bh[k]));
      if (u[k] == null) sb.Append("바뀐 것 없음\n");
      else sb.AppendFormat("{0},{1},{2},{3} ({4}칸)\n", F(u[k][0]), F(u[k][1]), F(u[k][2] - u[k][0]), F(u[k][3] - u[k][1]), u[k][4]);
    }
    found.Sort((p, r) => r[4].CompareTo(p[4]));
    for (int i = 0; i < Math.Min(14, found.Count); i++) sb.AppendFormat("  상자 밖: {0},{1},{2},{3} ({4}칸)\n", F(found[i][0]), F(found[i][1]), F(found[i][2] - found[i][0]), F(found[i][3] - found[i][1]), found[i][4]);
    return sb.ToString();
  }

  public static void DrawBoxes(string src, string outPng, double[] bx, double[] by, double[] bw, double[] bh) {
    using (var img = new Bitmap(src))
    using (var bmp = new Bitmap(img.Width, img.Height, PixelFormat.Format24bppRgb))
    using (var g = Graphics.FromImage(bmp))
    using (var pen = new Pen(Color.FromArgb(255, 255, 0, 80), 4))
    using (var font = new Font("Arial", 20, FontStyle.Bold))
    using (var bg = new SolidBrush(Color.FromArgb(255, 255, 0, 80))) {
      g.DrawImage(img, 0, 0, img.Width, img.Height);
      for (int k = 0; k < bx.Length; k++) {
        var r = Rect(img.Width, img.Height, bx[k], by[k], bw[k], bh[k]);
        g.DrawRectangle(pen, r[0], r[1], r[2] - r[0], r[3] - r[1]);
        g.FillRectangle(bg, r[0], Math.Max(0, r[1] - 30), 30, 30);
        g.DrawString((k + 1).ToString(), font, Brushes.White, r[0] + 4, Math.Max(0, r[1] - 30));
      }
      Directory.CreateDirectory(Path.GetDirectoryName(outPng));
      bmp.Save(outPng, ImageFormat.Png);
    }
  }
}
'@

function Get-PublicPath([string]$rel) { Join-Path $root ('public\' + ($rel -replace '/', '\')) }
function Get-RootPath([string]$rel) { Join-Path $root ($rel -replace '/', '\') }
function Write-Utf8([string]$path, [string]$text) {
  New-Item -ItemType Directory -Force (Split-Path -Parent $path) | Out-Null
  [IO.File]::WriteAllText($path, $text, (New-Object Text.UTF8Encoding($false)))
}

$jsonPath = Join-Path $root "public\puzzles\$Id.json"
if (-not (Test-Path $jsonPath)) { throw "작업 파일이 없어요: $jsonPath" }
$p = Get-Content $jsonPath -Raw -Encoding UTF8 | ConvertFrom-Json
$src = Get-PublicPath $p.source
if (-not (Test-Path $src)) { throw "원본 그림이 없어요: $src" }
$changes = @($p.changes)
$bx = [double[]]@($changes | ForEach-Object { $_.box.x })
$by = [double[]]@($changes | ForEach-Object { $_.box.y })
$bw = [double[]]@($changes | ForEach-Object { $_.box.w })
$bh = [double[]]@($changes | ForEach-Object { $_.box.h })

function Get-EditedPath {
  $e = Get-RootPath $p.edited
  if (-not (Test-Path $e)) { throw "제미나이가 만든 그림이 아직 없어요: $e" }
  return $e
}

switch ($Mode) {
  'boxes' {
    $out = Join-Path $root "work\preview\${Id}_boxes.png"
    [Pair]::DrawBoxes($src, $out, $bx, $by, $bw, $bh)
    Write-Host "상자 그림 저장: $out"
  }
  'prompt' {
    $size = [Pair]::ImageSize($src)
    $lines = New-Object System.Collections.Generic.List[string]
    $lines.Add("[틀린그림 짝 만들기 요청] $($p.id) - $($p.title)")
    $lines.Add("")
    $lines.Add("원본 그림: public/$($p.source)  (크기 $size)")
    $lines.Add("저장 위치: $($p.edited)")
    $lines.Add("")
    $lines.Add("규칙")
    $lines.Add("1. 원본 그림을 '편집'하세요. 새로 그리지 마세요.")
    $lines.Add("2. 크기($size), 구도, 물건 위치, 색감, 화풍을 원본과 똑같이 유지하세요.")
    $lines.Add("3. 아래 목록의 물건만 바꾸고, 다른 곳은 절대 손대지 마세요.")
    $lines.Add("4. 바꾼 물건은 원래 물건과 같은 자리에 비슷한 크기로 그리세요. 원래 자리 밖으로 넘치지 않게 하세요.")
    $lines.Add("5. 그림 1장만 만들어 저장 위치에 저장하고, 다른 파일(stagesData.ts 등)은 고치지 마세요.")
    $lines.Add("")
    $lines.Add("바꿀 곳")
    $i = 1
    foreach ($c in $changes) {
      $cx = [math]::Round($c.box.x + $c.box.w / 2); $cy = [math]::Round($c.box.y + $c.box.h / 2)
      $lines.Add("$i. $($c.target): $($c.change)  (위치: 가로 $cx%, 세로 $cy% 근처)")
      $i++
    }
    $lines.Add("")
    $lines.Add("이미지 생성 프롬프트 (영어)")
    $en = "Edit the provided image. Keep the exact same canvas size ($size), framing, composition, object positions, colors and art style. Change ONLY these items, each in its original place and at a similar size, and leave every other pixel unchanged: "
    $j = 1
    $en += (($changes | ForEach-Object { "($j) $($_.en)"; $j++ }) -join '; ') + '.'
    $lines.Add($en)
    $text = $lines -join "`r`n"
    $out = Join-Path $root "work\prompts\$Id.txt"
    Write-Utf8 $out $text
    Write-Host $text
    Write-Host ""
    Write-Host "요청문 저장: $out"
  }
  'detect' {
    Write-Host ([Pair]::Detect($src, (Get-EditedPath)))
  }
  'measure' {
    Write-Host ([Pair]::Measure($src, (Get-EditedPath), $bx, $by, $bw, $bh, 60))
  }
  'compose' {
    $edited = Get-EditedPath
    $outA = Get-PublicPath $p.imageA
    $outB = Get-PublicPath $p.imageB
    $report = [Pair]::Compose($src, $edited, $outA, $outB, $bx, $by, $bw, $bh, 92)
    $r = $report | ConvertFrom-Json
    $warn = New-Object System.Collections.Generic.List[string]
    if ($r.size -ne $r.editedSize) { $warn.Add("제미나이 그림 크기($($r.editedSize))가 원본($($r.size))과 달라서 맞춰 늘렸어요. 위치가 어긋났는지 확인하세요.") }
    if ($r.outsideChangedPixels -gt 0) { $warn.Add("상자 밖에서 $($r.outsideChangedPixels)픽셀이 달라요. 합성에 문제가 있어요.") }
    if ($r.editedNoise -gt 30) { $warn.Add("제미나이 그림이 원본과 전체적으로 많이 달라요(평균 차이 $($r.editedNoise)). 구도가 밀렸을 수 있어요.") }
    foreach ($b in $r.boxes) {
      $n = $b.index + 1
      if ($b.changedRatio -lt 0.03) { $warn.Add("${n}번 상자 안에서 바뀐 게 거의 없어요. 제미나이가 이 부분을 안 바꿨을 수 있어요.") }
      if ($b.spill -gt 60) { $warn.Add("${n}번: 바뀐 부분이 상자 밖으로 넘친 것 같아요(경계 차이 $($b.spill)). 상자를 키워 보세요.") }
    }
    $checkJson = $report.TrimEnd().TrimEnd('}').TrimEnd() + ",`n  `"warnings`": [" +
      (($warn | ForEach-Object { "`n    `"" + ($_ -replace '\\', '\\' -replace '"', '\"') + "`"" }) -join ',') +
      $(if ($warn.Count) { "`n  " } else { '' }) + "],`n  `"checkedAt`": `"$((Get-Date).ToString('s'))`"`n}"
    $checkPath = Join-Path $root "public\puzzles\$Id.check.json"
    Write-Utf8 $checkPath $checkJson
    Write-Host "짝 그림 저장: $outA"
    Write-Host "             $outB"
    Write-Host "검사 결과:   $checkPath"
    Write-Host ""
    Write-Host "상자 밖에서 달라진 픽셀: $($r.outsideChangedPixels)  (0이어야 정상)"
    foreach ($b in $r.boxes) { Write-Host ("  {0}번 상자: 바뀐 비율 {1:P0}, 경계 차이 {2}" -f ($b.index + 1), $b.changedRatio, $b.spill) }
    if ($warn.Count) { Write-Host ""; Write-Host "주의:"; $warn | ForEach-Object { Write-Host "  - $_" } }
    else { Write-Host "문제 없음" }
  }
}
