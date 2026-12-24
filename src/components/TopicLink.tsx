import { Link } from 'react-router'
import { topicCount, type Topic } from '../lib/data'

/** The topic's name, linked once it has questions. The link covers its nearest `relative` parent. */
export function TopicLink({ topic }: { topic: Topic }) {
  if (!topicCount(topic.id)) return topic.name
  return (
    <Link to={`/${topic.id}`} className="after:absolute after:inset-0 after:rounded-md hover:text-brand hover:underline">
      {topic.name}
    </Link>
  )
}
