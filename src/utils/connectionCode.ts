export function formatCodeMessage(studentName: string, code: string, appUrl: string): string {
  return `${studentName} 학생 연결 코드: ${code}\n${appUrl} 을 열고 이 숫자를 넣어 주세요. 7일 안에 한 번만 쓸 수 있어요.`
}

export function formatTeacherCodeMessage(teacherName: string, code: string): string {
  return `${teacherName} 선생님 연결 코드: ${code}\n앱 첫 화면에서 "연결 코드로 시작"을 누르고 넣어 주세요. 7일 안에 한 번만 쓸 수 있어요.`
}
