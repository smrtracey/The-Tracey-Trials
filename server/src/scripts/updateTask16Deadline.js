import { connectDatabase } from '../config/db.js'
import { Task } from '../models/Task.js'

const TASK_NUMBER = 16
const DEADLINE_AT = new Date('2026-09-15T23:59:59.000Z')

async function run() {
  await connectDatabase()

  const task = await Task.findOneAndUpdate(
    { taskNumber: TASK_NUMBER },
    {
      $set: {
        taskTypes: ['timed'],
        category: 'timed',
        hasTimeConstraint: true,
        deadlineLabel: 'September 15th',
        deadlineAt: DEADLINE_AT,
      },
      $setOnInsert: {
        title: 'Task and you shall receive',
        goal: 'Create the best Task',
        description:
          "You have 3 months to submit your task. In the following 3 months other players will try to complete the tasks you've made. Taskmaster will assign points based on how much he likes the task and how many other players completed them.",
        audience: 'all',
        taskSource: 'core',
        hasSubmission: true,
      },
    },
    { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true },
  ).select('taskNumber title taskTypes category hasTimeConstraint deadlineLabel deadlineAt')

  if (!task) {
    throw new Error(`Task ${TASK_NUMBER} was not found.`)
  }

  console.log(JSON.stringify(task, null, 2))
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
