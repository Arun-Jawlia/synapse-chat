
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Props = {
  message: any;
  isAI: boolean;
};

export const MessageContent = ({ message, isAI }: Props) => {
  if (!message?.text) return null;

  return isAI ? (
    <>
      <div className="flex items-center gap-2 mb-1 text-xs text-purple-600 font-medium">
        🤖 AI Assistant
      </div>

      <div className="text-sm mt-1 leading-relaxed prose prose-sm max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {message.text}
        </ReactMarkdown>
      </div>
    </>
  ) : (
    <p className="leading-relaxed">
      {message.text}
    </p>
  );
};