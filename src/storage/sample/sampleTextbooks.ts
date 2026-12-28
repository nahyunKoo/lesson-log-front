import type { Textbook } from '../../types/textbook'
import { parseGrade } from '../../utils/studentGrade'

type Unit = [name: string, startPage: number]

function createTextbook(id: string, name: string, units: Unit[]): Textbook {
  return {
    id,
    name,
    ...parseGrade(name.split(' ')[1]?.slice(0, 2) ?? ''),
    units: units.map(([unit, startPage]) => ({ name: unit, startPage })),
  }
}

export const sampleTextbooks: Textbook[] = [
  createTextbook('book-1', '디딤돌 초5-1', [
    ['자연수의 혼합 계산', 6],
    ['약수와 배수', 32],
    ['규칙과 대응', 56],
    ['약분과 통분', 72],
    ['분수의 덧셈과 뺄셈', 88],
    ['다각형의 둘레와 넓이', 104],
  ]),
  createTextbook('book-2', '최상위 초6-1', [
    ['분수의 나눗셈', 6],
    ['각기둥과 각뿔', 44],
    ['소수의 나눗셈', 64],
    ['비와 비율', 84],
    ['여러 가지 그래프', 104],
    ['직육면체의 부피와 겉넓이', 124],
  ]),
  createTextbook('book-3', '개념원리 중1-1', [
    ['소인수분해', 6],
    ['정수와 유리수', 20],
    ['문자와 식', 36],
    ['일차방정식', 52],
    ['일차방정식의 활용', 78],
    ['좌표평면과 그래프', 98],
    ['정비례와 반비례', 118],
  ]),
  createTextbook('book-4', '쎈 중2-1', [
    ['유리수와 순환소수', 6],
    ['식의 계산', 22],
    ['일차부등식', 36],
    ['연립방정식', 50],
    ['연립방정식의 활용', 64],
    ['일차함수의 그래프', 76],
    ['일차함수와 일차방정식', 100],
  ]),
  createTextbook('book-5', 'RPM 중3-1', [
    ['제곱근과 실수', 6],
    ['근호를 포함한 식의 계산', 14],
    ['인수분해', 22],
    ['이차방정식', 30],
    ['이차방정식의 활용', 38],
    ['이차함수의 그래프', 44],
    ['이차함수의 활용', 50],
  ]),
  createTextbook('book-6', '쎈 중3-1', [
    ['제곱근과 실수', 6],
    ['근호를 포함한 식의 계산', 22],
    ['인수분해', 38],
    ['이차방정식', 54],
    ['이차방정식의 활용', 70],
    ['이차함수의 그래프', 86],
    ['이차함수의 활용', 102],
  ]),
]
