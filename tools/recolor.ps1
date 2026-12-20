<#
  색 바꾸기로 "고친 그림" 만들기 (제미나이 대신)

  사용법 (프로젝트 폴더에서):
    npm run recolor -- <그림ID>

  public/puzzles/<ID>.json 의 각 change 에 있는 recolor { from, to } 에 따라
  상자 안에서 from 색 픽셀만 골라 to 색으로 바꾼 그림을 work/edited/<ID>.png 로 저장한다.
  그다음 `npm run pair -- <ID> compose` 로 합성·검사한다.

  색 이름: red orange yellow gold green mint teal lightblue blue navy purple pink magenta cream bluegrey redorange
  recolor.solid = true 이면 상자 밖으로 이어져도 배경으로 보지 않는다 (상자를 물건에 딱 맞게 그렸을 때)
          brown white silver grey black any(채도 높은 모든 색, from 전용)

  recolor.poly = [[[x,y],...], ...] 이면 물건 모양(그림 크기에 대한 퍼센트)대로 안쪽 전체를 칠한다. 작은 물건이 반쪽만 칠해지는 것을 막는다.
          - 두 번째 모양부터는 구멍이 된다. from 이 any 면 안쪽 전부, 다른 색이면 그 색만 칠한다.
          - recolor.dark = true 이면 검은 물건도 색이 보이도록 밝게 올린다.
  recolorBase (작업 파일 맨 바깥) 가 있으면 원본 대신 그 그림(Gemini 결과)에서 시작하고, recolor 가 있는 곳만 원본에서 다시 칠한다.
#>
param([Parameter(Mandatory = $true, Position = 0)][string]$Id)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot

Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;

public static class Recolor {
  static void ToHsv(int r, int g, int b, out double h, out double s, out double v) {
    double R = r / 255.0, G = g / 255.0, B = b / 255.0;
    double max = Math.Max(R, Math.Max(G, B)), min = Math.Min(R, Math.Min(G, B)), d = max - min;
    v = max; s = max <= 0 ? 0 : d / max;
    if (d <= 1e-9) h = 0;
    else if (max == R) h = 60 * (((G - B) / d) % 6);
    else if (max == G) h = 60 * (((B - R) / d) + 2);
    else h = 60 * (((R - G) / d) + 4);
    if (h < 0) h += 360;
  }
  static void ToRgb(double h, double s, double v, out int r, out int g, out int b) {
    h = ((h % 360) + 360) % 360; s = Clamp(s); v = Clamp(v);
    double c = v * s, x = c * (1 - Math.Abs((h / 60) % 2 - 1)), m = v - c, R, G, B;
    if (h < 60) { R = c; G = x; B = 0; } else if (h < 120) { R = x; G = c; B = 0; }
    else if (h < 180) { R = 0; G = c; B = x; } else if (h < 240) { R = 0; G = x; B = c; }
    else if (h < 300) { R = x; G = 0; B = c; } else { R = c; G = 0; B = x; }
    r = (int)Math.Round((R + m) * 255); g = (int)Math.Round((G + m) * 255); b = (int)Math.Round((B + m) * 255);
  }
  static double Clamp(double v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  static bool Hue(double h, double a, double b) { return a <= b ? (h >= a && h < b) : (h >= a || h < b); }

  public static bool Match(string c, double h, double s, double v) {
    switch (c) {
      case "red": return Hue(h, 340, 15) && s > 0.35 && v > 0.25;
      case "orange": return Hue(h, 12, 42) && s > 0.4 && v > 0.4;
      // 빛나는 달·별·등불은 채도가 낮은 연노랑이라 밝은 곳은 기준을 낮춘다
      case "yellow": return Hue(h, 35, 70) && ((s > 0.3 && v > 0.5) || (s > 0.14 && v > 0.75));
      case "gold": return Hue(h, 28, 62) && ((s > 0.28 && v > 0.3) || (s > 0.14 && v > 0.75));
      case "green": return Hue(h, 62, 165) && s > 0.22 && v > 0.18;
      // 크림색·살구색·연한 베이지 (하얀 토끼, 종이, 드레스처럼 따뜻한 흰색)
      case "cream": return Hue(h, 18, 60) && s > 0.08 && s < 0.45 && v > 0.72;
      // 회청색 (아주 연한 하늘색·민트빛 회색: 흐린 파랑새, 바랜 지붕)
      case "bluegrey": return Hue(h, 140, 235) && s > 0.03 && s < 0.32 && v > 0.25;
      // 빨강~주황 사이 (기와 지붕처럼 두 색이 섞인 것)
      case "redorange": return Hue(h, 345, 32) && s > 0.45 && v > 0.35;
      case "mint": return Hue(h, 135, 180) && s > 0.15 && v > 0.4;
      case "teal": return Hue(h, 160, 205) && s > 0.22 && v > 0.2;
      case "lightblue": return Hue(h, 178, 220) && s > 0.12 && v > 0.55;
      case "blue": return Hue(h, 190, 255) && s > 0.28 && v > 0.18;
      case "navy": return Hue(h, 205, 265) && s > 0.28 && v < 0.55;
      case "purple": return Hue(h, 248, 300) && s > 0.18 && v > 0.18;
      case "pink": return (Hue(h, 295, 360) && s > 0.12 && v > 0.5) || (Hue(h, 0, 15) && s > 0.12 && s < 0.6 && v > 0.7);
      case "magenta": return Hue(h, 285, 340) && s > 0.35 && v > 0.25;
      case "brown": return Hue(h, 8, 45) && s > 0.28 && v > 0.12 && v < 0.8;
      case "white": return s < 0.2 && v > 0.7;
      case "silver": case "grey": return s < 0.22 && v > 0.2 && v < 0.9;
      case "black": return v < 0.25;
      case "any": return s > 0.3 && v > 0.2;
    }
    throw new ArgumentException("모르는 색 이름: " + c);
  }
  static bool Achromatic(string c) { return c == "white" || c == "silver" || c == "grey" || c == "black" || c == "cream" || c == "bluegrey"; }

  public static void Apply(string from, string to, double h, double s, double v, out double H, out double S, out double V) {
    H = h; S = s; V = v;
    bool ach = Achromatic(from);
    switch (to) {
      case "white": S = s * 0.08; V = 0.8 + 0.2 * v; return;
      case "silver": case "grey": S = s * 0.06; V = 0.3 + 0.65 * v; return;
      case "black": S = s * 0.3; V = v * 0.25; return;
      case "brown": H = 28; S = Math.Max(0.55, s); V = Math.Min(v, 0.65) * (ach ? 0.6 : 1); return;
      case "gold": H = 45; S = ach ? 0.65 : Math.Max(0.55, s); V = Math.Max(0.5, v); return;
    }
    double hue, minS, maxS, minV;
    switch (to) {
      case "red": hue = 0; minS = 0.55; maxS = 1; minV = 0.4; break;
      case "orange": hue = 28; minS = 0.6; maxS = 1; minV = 0.55; break;
      case "yellow": hue = 52; minS = 0.55; maxS = 1; minV = 0.75; break;
      case "green": hue = 120; minS = 0.45; maxS = 1; minV = 0.3; break;
      case "mint": hue = 155; minS = 0.3; maxS = 0.6; minV = 0.65; break;
      case "teal": hue = 180; minS = 0.45; maxS = 1; minV = 0.35; break;
      case "lightblue": hue = 198; minS = 0.3; maxS = 0.6; minV = 0.75; break;
      case "blue": hue = 222; minS = 0.5; maxS = 1; minV = 0.35; break;
      case "navy": hue = 230; minS = 0.55; maxS = 1; minV = 0.15; break;
      case "purple": hue = 275; minS = 0.4; maxS = 1; minV = 0.3; break;
      case "pink": hue = 335; minS = 0.3; maxS = 0.65; minV = 0.75; break;
      case "magenta": hue = 315; minS = 0.5; maxS = 1; minV = 0.4; break;
      default: throw new ArgumentException("모르는 색 이름: " + to);
    }
    H = hue;
    S = ach ? (minS + maxS) / 2 : Math.Min(maxS, Math.Max(minS, s));
    if (from == "black") V = 0.3 + v * 2; else V = Math.Max(minV, v);
    if (to == "navy") V = v * 0.6;
  }

  static bool Outside(byte[] D, int W, int H, int x, int y, string from) {
    if (x < 0 || y < 0 || x >= W || y >= H) return false;
    int i = (y * W + x) * 3; double h, s, v;
    ToHsv(D[i + 2], D[i + 1], D[i], out h, out s, out v);
    return Match(from, h, s, v);
  }

  // 반환: 바뀐 픽셀 수
  public static string LastInfo = "";
  public static int Run(byte[] D, int W, int H, int x0, int y0, int x1, int y1, string from, string to, bool solid) {
    int bw = x1 - x0, bh = y1 - y0;
    var mask = new bool[bw * bh];
    for (int y = 0; y < bh; y++) for (int x = 0; x < bw; x++) {
      int i = ((y + y0) * W + (x + x0)) * 3; double h, s, v;
      ToHsv(D[i + 2], D[i + 1], D[i], out h, out s, out v);
      mask[y * bw + x] = Match(from, h, s, v);
    }
    // 덩어리 나누기
    //  - 상자 테두리에서 바로 바깥 픽셀도 같은 색인 곳(새는 곳)이 길면, 상자 밖으로 이어지는 배경으로 보고 뺀다
    //    (상자를 물건에 딱 맞게 그려도 물건 바깥은 다른 색이라 새지 않는다)
    //  - 상자 가운데(60%) 영역에 걸친 덩어리를 고르고, 그중 가장 큰 것의 15% 이상만 남긴다
    var label = new int[bw * bh]; var sizes = new List<int> { 0 }; var edges = new List<int> { 0 }; var central = new List<bool> { false };
    int L = 0; var q = new Queue<int>();
    int cx0 = (int)(bw * 0.2), cx1 = (int)(bw * 0.8), cy0 = (int)(bh * 0.2), cy1 = (int)(bh * 0.8);
    int leakLimit = Math.Max(6, (int)(0.3 * (bw + bh)));
    for (int p = 0; p < mask.Length; p++) {
      if (!mask[p] || label[p] != 0) continue;
      L++; int n = 0; label[p] = L; q.Enqueue(p);
      int leak = 0; bool cen = false;
      while (q.Count > 0) {
        int c = q.Dequeue(); n++; int cx = c % bw, cy = c / bw;
        if (cx == 0 && Outside(D, W, H, x0 - 1, y0 + cy, from)) leak++;
        if (cx == bw - 1 && Outside(D, W, H, x1, y0 + cy, from)) leak++;
        if (cy == 0 && Outside(D, W, H, x0 + cx, y0 - 1, from)) leak++;
        if (cy == bh - 1 && Outside(D, W, H, x0 + cx, y1, from)) leak++;
        if (cx >= cx0 && cx < cx1 && cy >= cy0 && cy < cy1) cen = true;
        for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) {
          int nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= bw || ny >= bh) continue;
          int ni = ny * bw + nx; if (mask[ni] && label[ni] == 0) { label[ni] = L; q.Enqueue(ni); }
        }
      }
      // 상자의 40%보다 작은 덩어리는 조금 새더라도 물건으로 본다 (등불 빛, 손잡이처럼 가늘게 이어진 경우)
      if (solid || n < 0.4 * bw * bh) leak = Math.Min(leak, leakLimit - 1);
      sizes.Add(n); edges.Add(leak); central.Add(cen);
    }
    var keep = new bool[sizes.Count];
    // 1순위: 배경 아님 + 가운데에 걸침, 2순위: 배경 아님, 3순위: 전부
    for (int tier = 0; tier < 3; tier++) {
      int largest = 0;
      for (int k = 1; k < sizes.Count; k++) {
        bool ok = tier == 2 || (edges[k] < leakLimit && (tier == 1 || central[k]));
        if (ok && sizes[k] >= 25) largest = Math.Max(largest, sizes[k]);
      }
      if (largest == 0) continue;
      int keepMin = Math.Max(25, (int)(largest * 0.15));
      for (int k = 1; k < sizes.Count; k++) {
        bool ok = tier == 2 || (edges[k] < leakLimit && (tier == 1 || central[k]));
        keep[k] = ok && sizes[k] >= keepMin;
      }
      break;
    }
    var alpha = new double[bw * bh];
    for (int p = 0; p < mask.Length; p++) alpha[p] = (label[p] > 0 && keep[label[p]]) ? 1 : 0;
    {
      int mc = 0, kc = 0;
      for (int p = 0; p < mask.Length; p++) { if (mask[p]) mc++; if (alpha[p] > 0) kc++; }
      var big = new List<string>();
      for (int k = 1; k < sizes.Count; k++) if (sizes[k] >= 25) big.Add(sizes[k] + (central[k] ? "c" : "") + "/새는곳" + edges[k]);
      LastInfo = "찾은 픽셀 " + mc + ", 남긴 픽셀 " + kc + ", 배경기준 " + leakLimit + ", 덩어리 [" + string.Join(" ", big.ToArray()) + "]";
    }
    // 테두리 부드럽게: 한 칸 넓히고 두 번 흐리게
    var a2 = new double[bw * bh];
    for (int y = 0; y < bh; y++) for (int x = 0; x < bw; x++) {
      double m = 0;
      for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) {
        int nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < bw && ny < bh) m = Math.Max(m, alpha[ny * bw + nx]);
      }
      a2[y * bw + x] = m;
    }
    for (int pass = 0; pass < 2; pass++) {
      var a3 = new double[bw * bh];
      for (int y = 0; y < bh; y++) for (int x = 0; x < bw; x++) {
        double sum = 0; int cnt = 0;
        for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) {
          int nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < bw && ny < bh) { sum += a2[ny * bw + nx]; cnt++; }
        }
        a3[y * bw + x] = sum / cnt;
      }
      a2 = a3;
    }
    int changed = 0;
    for (int y = 0; y < bh; y++) for (int x = 0; x < bw; x++) {
      double a = a2[y * bw + x]; if (a <= 0.01) continue;
      int i = ((y + y0) * W + (x + x0)) * 3; double h, s, v, Hh, Ss, Vv; int r, g, b;
      ToHsv(D[i + 2], D[i + 1], D[i], out h, out s, out v);
      Apply(from, to, h, s, v, out Hh, out Ss, out Vv);
      ToRgb(Hh, Ss, Vv, out r, out g, out b);
      D[i + 2] = (byte)Math.Round(D[i + 2] * (1 - a) + r * a);
      D[i + 1] = (byte)Math.Round(D[i + 1] * (1 - a) + g * a);
      D[i] = (byte)Math.Round(D[i] * (1 - a) + b * a);
      if (a > 0.5) changed++;
    }
    return changed;
  }

  static byte[] Load(string path, int W, int H) {
    using (var img = new Bitmap(path)) using (var b = new Bitmap(W, H, PixelFormat.Format24bppRgb)) {
      using (var g = Graphics.FromImage(b)) {
        g.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;
        g.PixelOffsetMode = System.Drawing.Drawing2D.PixelOffsetMode.HighQuality;
        g.DrawImage(img, 0, 0, W, H);
      }
      return Bytes(b);
    }
  }
  static byte[] Bytes(Bitmap b) {
    int W = b.Width, H = b.Height; var D = new byte[W * H * 3];
    var bd = b.LockBits(new Rectangle(0, 0, W, H), ImageLockMode.ReadOnly, PixelFormat.Format24bppRgb);
    for (int y = 0; y < H; y++) Marshal.Copy(bd.Scan0 + y * bd.Stride, D, y * W * 3, W * 3);
    b.UnlockBits(bd); return D;
  }

  // 물건 모양(poly)대로 안쪽을 칠한다. 어두운 외곽선은 남긴다. 반환: 바뀐 픽셀 수
  static int RunPoly(byte[] D, int W, int H, string poly, string from, string to, bool dark) {
    byte[] M;
    using (var m = new Bitmap(W, H, PixelFormat.Format24bppRgb)) {
      using (var g = Graphics.FromImage(m)) using (var path = new System.Drawing.Drawing2D.GraphicsPath(System.Drawing.Drawing2D.FillMode.Alternate)) {
        g.SmoothingMode = System.Drawing.Drawing2D.SmoothingMode.AntiAlias;
        foreach (var part in poly.Split('|')) {
          var pts = new List<PointF>();
          foreach (var s in part.Split(' ')) {
            var xy = s.Split(','); var ci = System.Globalization.CultureInfo.InvariantCulture;
            pts.Add(new PointF((float)(double.Parse(xy[0], ci) * W / 100), (float)(double.Parse(xy[1], ci) * H / 100)));
          }
          path.AddPolygon(pts.ToArray());
        }
        g.FillPath(Brushes.White, path);
      }
      M = Bytes(m);
    }
    string look = to == "white" || to == "black" || to == "silver" ? to : null;
    int changed = 0;
    for (int p = 0; p < W * H; p++) {
      double a = M[p * 3] / 255.0; if (a <= 0.01) continue;
      int i = p * 3; double h, s, v, Hh, Ss, Vv; int r, g, b;
      ToHsv(D[i + 2], D[i + 1], D[i], out h, out s, out v);
      if (from != "any" && !Match(from, h, s, v)) continue;
      if (!dark) a *= Clamp((v - 0.16) / 0.14);
      Apply(from == "any" ? "grey" : from, to, h, s, v, out Hh, out Ss, out Vv);
      if (look == null) { Ss = Math.Max(0.62, Math.Min(0.85, s)); Vv = dark ? Clamp(0.3 + v * 1.3) : Clamp(0.12 + v * 1.05); }
      ToRgb(Hh, Ss, Vv, out r, out g, out b);
      D[i + 2] = (byte)Math.Round(D[i + 2] * (1 - a) + r * a);
      D[i + 1] = (byte)Math.Round(D[i + 1] * (1 - a) + g * a);
      D[i] = (byte)Math.Round(D[i] * (1 - a) + b * a);
      if (a > 0.5) changed++;
    }
    return changed;
  }

  public static string Process(string src, string basePng, string outPng, double[] bx, double[] by, double[] bw, double[] bh, string[] from, string[] to, bool[] solid, string[] poly, bool[] dark) {
    using (var img = new Bitmap(src)) {
      int W = img.Width, H = img.Height;
      var D = new byte[W * H * 3];
      var bd = img.LockBits(new Rectangle(0, 0, W, H), ImageLockMode.ReadOnly, PixelFormat.Format24bppRgb);
      for (int y = 0; y < H; y++) Marshal.Copy(bd.Scan0 + y * bd.Stride, D, y * W * 3, W * 3);
      img.UnlockBits(bd);
      byte[] orig = null;
      if (!string.IsNullOrEmpty(basePng)) { orig = D; D = Load(basePng, W, H); }
      var report = new System.Text.StringBuilder();
      for (int k = 0; k < bx.Length; k++) {
        int x0 = Math.Max(0, (int)Math.Round(bx[k] * W / 100)), y0 = Math.Max(0, (int)Math.Round(by[k] * H / 100));
        int x1 = Math.Min(W, (int)Math.Round((bx[k] + bw[k]) * W / 100)), y1 = Math.Min(H, (int)Math.Round((by[k] + bh[k]) * H / 100));
        if (string.IsNullOrEmpty(to[k])) { report.AppendFormat("  {0}번: 그대로 둠\n", k + 1); continue; }
        if (orig != null) for (int y = y0; y < y1; y++) Array.Copy(orig, (y * W + x0) * 3, D, (y * W + x0) * 3, (x1 - x0) * 3);
        int n = string.IsNullOrEmpty(poly[k]) ? Run(D, W, H, x0, y0, x1, y1, from[k], to[k], solid[k]) : RunPoly(D, W, H, poly[k], from[k], to[k], dark[k]);
        double pct = 100.0 * n / Math.Max(1, (x1 - x0) * (y1 - y0));
        report.AppendFormat("  {0}번 {1} -> {2}: 상자의 {3:0}% 바꿈{4}\n", k + 1, from[k], to[k], pct, pct < 3 ? "  ← 거의 못 찾음, 색 이름이나 상자를 확인하세요 (" + LastInfo + ")" : "");
      }
      using (var outBmp = new Bitmap(W, H, PixelFormat.Format24bppRgb)) {
        var od = outBmp.LockBits(new Rectangle(0, 0, W, H), ImageLockMode.WriteOnly, PixelFormat.Format24bppRgb);
        for (int y = 0; y < H; y++) Marshal.Copy(D, y * W * 3, od.Scan0 + y * od.Stride, W * 3);
        outBmp.UnlockBits(od);
        Directory.CreateDirectory(Path.GetDirectoryName(outPng));
        outBmp.Save(outPng, ImageFormat.Png);
      }
      return report.ToString();
    }
  }
}
'@

$jsonPath = Join-Path $root "public\puzzles\$Id.json"
if (-not (Test-Path $jsonPath)) { throw "작업 파일이 없어요: $jsonPath" }
$p = Get-Content $jsonPath -Raw -Encoding UTF8 | ConvertFrom-Json
$changes = @($p.changes)
$missing = @(); $i = 1
foreach ($c in $changes) { if (-not $c.recolor) { $missing += $i }; $i++ }
if ($missing.Count -and -not $p.recolorBase) { throw "recolor(from/to)가 없는 항목: $($missing -join ', ')번" }
$src = Join-Path $root ('public\' + ($p.source -replace '/', '\'))
$out = Join-Path $root ($p.edited -replace '/', '\')
$base = if ($p.recolorBase) { Join-Path $root ($p.recolorBase -replace '/', '\') } else { '' }
# [[[x,y],...],...] → "x,y x,y|x,y ..."
$polys = [string[]]@($changes | ForEach-Object {
  if ($_.recolor.poly) { @($_.recolor.poly | ForEach-Object { @($_ | ForEach-Object { "$($_[0]),$($_[1])" }) -join ' ' }) -join '|' } else { '' }
})
$report = [Recolor]::Process($src, $base, $out,
  [double[]]@($changes | ForEach-Object { $_.box.x }), [double[]]@($changes | ForEach-Object { $_.box.y }),
  [double[]]@($changes | ForEach-Object { $_.box.w }), [double[]]@($changes | ForEach-Object { $_.box.h }),
  [string[]]@($changes | ForEach-Object { $_.recolor.from }), [string[]]@($changes | ForEach-Object { $_.recolor.to }),
  [bool[]]@($changes | ForEach-Object { [bool]$_.recolor.solid }), $polys,
  [bool[]]@($changes | ForEach-Object { [bool]$_.recolor.dark }))
Write-Host "고친 그림 저장: $out"
Write-Host $report
