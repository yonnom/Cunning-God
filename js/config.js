// 빌드 설정
// RELEASE를 true로 바꾸면 설정의 테스트 모드가 숨겨진다(출시 버전).
const CONFIG = {
  VERSION: '아이폰 테스트 1',   // 버전을 저장할 때마다 바꾼다 (../버전기록.md 참고)
  RELEASE: false,
  SAVE_KEY: 'cunning-god-save',
  SAVE_VERSION: 1,
  AUTOSAVE_MS: 10000,
  // 저장 위치: 'local' = 브라우저 저장소(웹 테스트), 'google' = 구글 계정 클라우드(앱 출시 때 구현)
  SAVE_TARGETS: ['local'],
  // 후기 설문 (베타버전 15): 게임 안에서 답하고, 이 주소(구글 Apps Script 웹 앱)로 보낸다.
  // 비어 있으면 웹 테스트용으로 이 기기에만 보관한다. 서버 코드와 설치 방법: ../설문 서버/
  // 플레이스토어 리뷰 버튼 (베타버전 26): 앱 패키지 이름. 출시할 때 실제 이름으로 바꾼다
  PLAY_PACKAGE: 'com.cunninggod.game',
  // 개인정보처리방침 웹 주소. 비어 있으면 설정 버튼이 게임 안 요약을 보여 준다 (출시 전에 꼭 채운다)
  PRIVACY_URL: '',
  SURVEY_URL: 'https://script.google.com/macros/s/AKfycbx9_f84EiaCdilfxxDzOXdjbeBtdy2itzpzVEAItDO1stOrRi7FCJAlDrQvEb4RGR-Azg/exec',
};
