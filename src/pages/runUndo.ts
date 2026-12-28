import { cancelCoinGifts } from '../api/coins'
import { deleteGroup } from '../api/groups'
import { addExtraLesson, moveLesson, removeExtraLesson, resumeLesson } from '../api/lessons'
import type { Undo } from '../utils/notice'

export function runUndo(undo: Undo): Promise<void> {
  switch (undo.kind) {
    case 'remove-extra':
      return removeExtraLesson(undo.key)
    case 'add-extra':
      return addExtraLesson(undo.key, undo.extra)
    case 'move-lesson':
      return moveLesson(undo.key, undo.move)
    case 'resume-lesson':
      return resumeLesson(undo.key)
    case 'cancel-coins':
      return cancelCoinGifts(undo.ids)
    case 'delete-group':
      return deleteGroup(undo.groupId)
  }
}
