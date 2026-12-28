import { getGroups, updateGroup } from '../../storage/groupStorage'
import { getJournals, updateJournal } from '../../storage/journalStorage'
import { getStoredLessons, storeLesson } from '../../storage/lessonStorage'
import { renameCheckedBook } from '../../storage/studentAccountStorage'
import { getRegisteredStudents, registerStudents } from '../../storage/studentStorage'
import { getTextbooks, saveTextbooks } from '../../storage/textbookStorage'
import type { Student } from '../../types/group'
import type { LessonEntry } from '../../types/lesson'
import type { TextbookForm } from '../../types/textbook'
import { generateId } from '../../utils/generateId'

function isNameTaken(name: string, textbookId?: string): boolean {
  return getTextbooks().some((book) => book.name === name && book.id !== textbookId)
}

function changeStudentTextbooks(change: (names: string[]) => string[]): void {
  const update = (student: Student) => ({ ...student, textbooks: change(student.textbooks) })
  registerStudents(getRegisteredStudents().map(update))
  getGroups().forEach((group) => updateGroup({ ...group, students: group.students.map(update) }))
}

function renameInRecords(previous: string, name: string): void {
  const rename = (entry: LessonEntry): LessonEntry => ({
    ...entry,
    homework: entry.homework.map((item) =>
      item.kind === 'book' && item.title === previous ? { ...item, title: name } : item,
    ),
  })
  getJournals().forEach((journal) =>
    updateJournal({ ...journal, entries: journal.entries.map(rename) }),
  )
  getStoredLessons().forEach((lesson) =>
    storeLesson({ ...lesson, entries: lesson.entries.map(rename) }),
  )
  renameCheckedBook(previous, name)
  changeStudentTextbooks((names) => names.map((item) => (item === previous ? name : item)))
}

export function createTextbook(form: TextbookForm): boolean {
  if (isNameTaken(form.name)) return false

  saveTextbooks([...getTextbooks(), { id: generateId(), ...form }])
  return true
}

export function changeTextbook(textbookId: string, form: TextbookForm): boolean {
  const textbooks = getTextbooks()
  const previous = textbooks.find(({ id }) => id === textbookId)
  if (!previous || isNameTaken(form.name, textbookId)) return false

  saveTextbooks(
    textbooks.map((book) => (book.id === textbookId ? { id: textbookId, ...form } : book)),
  )
  if (previous.name !== form.name) renameInRecords(previous.name, form.name)
  return true
}

export function removeTextbook(textbookId: string): void {
  const textbooks = getTextbooks()
  const removed = textbooks.find(({ id }) => id === textbookId)
  if (!removed) return

  saveTextbooks(textbooks.filter(({ id }) => id !== textbookId))
  changeStudentTextbooks((names) => names.filter((name) => name !== removed.name))
}
