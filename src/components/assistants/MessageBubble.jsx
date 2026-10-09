import ReactMarkdown from 'react-markdown';
import { Loader2, Check, AlertCircle } from 'lucide-react';
const failed = (tc) => ['failed', 'error'].includes(tc.status);
const done = (tc) => ['completed', 'success'].includes(tc.status);
export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  return <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
    <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${isUser ? 'bg-foreground text-background' : 'bg-card border border-border'}`}>
      {message.content && (isUser ? <p className="whitespace-pre-wrap">{message.content}</p> : <ReactMarkdown className="prose prose-sm max-w-none text-foreground [&_a]:underline">{message.content}</ReactMarkdown>)}
      {message.tool_calls?.map((tc, i) => <p key={i} className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
        {failed(tc) ? <AlertCircle className="h-3.5 w-3.5" /> : done(tc) ? <Check className="h-3.5 w-3.5" /> : <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        {tc.display_projection?.label || (tc.name || '').replace(/[._]/g, ' ')}
      </p>)}
    </div>
  </div>;
}