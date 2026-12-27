export type IcsEvent = {
  uid: string
  title: string
  classCode: string
  dtstart: string
}

export function parseIcs(text: string): IcsEvent[] {
  // 1. glue the split lines back together
  const unfolded = text.replace(/\r?\n[ \t]/g, '')

  // 2. split into events, drop the header
  const blocks = unfolded.split('BEGIN:VEVENT').slice(1)

  // 3. pull the three lines out of each event
  return blocks.map((block) => {
    const lines = block.split(/\r?\n/)

    const uid = lines.find((l) => l.startsWith('UID')) ?? ''
    const cleanedUID = uid.slice(4)
    const summary = lines.find((l) => l.startsWith('SUMMARY')) ?? ''
    const cleanedSUMMARY = summary.slice(8)
    const index = cleanedSUMMARY.lastIndexOf('[')
    const title = index === -1 ? cleanedSUMMARY : cleanedSUMMARY.slice(0, index).trim()
    const classCode = index === -1 ? '' : cleanedSUMMARY.slice(index + 1, -1)

    const dtstart = lines.find((l) => l.startsWith('DTSTART')) ?? ''

    return { uid: cleanedUID, title, classCode, dtstart }
  })
}