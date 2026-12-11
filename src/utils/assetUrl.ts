// 그림 주소 앞에 배포 경로를 붙인다.
// GitHub Pages는 https://<아이디>.github.io/<저장소>/ 아래에서 열리므로 '/assets/a.jpg'를 그대로 쓰면 그림이 깨진다.
// 개발 서버에서는 BASE_URL이 '/'라서 주소가 그대로다.
export function assetUrl(path: string | undefined): string | undefined {
  if (!path || !path.startsWith('/') || path.startsWith('//')) return path;
  return import.meta.env.BASE_URL.replace(/\/$/, '') + path;
}
