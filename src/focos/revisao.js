import { FOCO_PADRAO } from '../pomodoro/pomodoro'

// O foco iniciado na revisão não pertence a uma tarefa da lista. O id é gravado em `focos`, por isso não muda
export const REVISAO = { id: 'review', title: 'Review', subtasks: [], focusMinutes: FOCO_PADRAO }
