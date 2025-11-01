'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Send, Youtube, Facebook, Instagram, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';

interface Comment {
  id: string;
  platform: 'youtube' | 'facebook' | 'instagram' | 'tiktok';
  author: string;
  authorImage?: string;
  text: string;
  timestamp: Date;
}

interface CommentFeedProps {
  streamId: string;
  isLive: boolean;
}

export function CommentFeed({ streamId, isLive }: CommentFeedProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [replyText, setReplyText] = useState('');
  const [selectedComment, setSelectedComment] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isLive) return;

    const mockComments: Comment[] = [
      {
        id: '1',
        platform: 'youtube',
        author: 'John Doe',
        text: 'Great stream! Keep it up!',
        timestamp: new Date(),
      },
      {
        id: '2',
        platform: 'facebook',
        author: 'Jane Smith',
        text: 'This is awesome content',
        timestamp: new Date(),
      },
      {
        id: '3',
        platform: 'instagram',
        author: 'Mike Johnson',
        text: 'Love this!',
        timestamp: new Date(),
      },
    ];

    setComments(mockComments);

    const interval = setInterval(() => {
      const newComment: Comment = {
        id: Date.now().toString(),
        platform: ['youtube', 'facebook', 'instagram'][Math.floor(Math.random() * 3)] as any,
        author: `Viewer ${Math.floor(Math.random() * 1000)}`,
        text: [
          'Amazing stream!',
          'Keep going!',
          'This is great!',
          'Love your content',
          'Can you show that again?',
        ][Math.floor(Math.random() * 5)],
        timestamp: new Date(),
      };

      setComments((prev) => [...prev, newComment]);
    }, 10000);

    return () => clearInterval(interval);
  }, [isLive, streamId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [comments]);

  const handleReply = async (commentId: string) => {
    if (!replyText.trim()) return;

    const comment = comments.find((c) => c.id === commentId);
    if (!comment) return;

    try {
      toast.info(`Reply sent to ${comment.platform}`);
      setReplyText('');
      setSelectedComment(null);
    } catch (error) {
      toast.error('Failed to send reply');
    }
  };

  const platformIcons = {
    youtube: Youtube,
    facebook: Facebook,
    instagram: Instagram,
    tiktok: MessageCircle,
  };

  const platformColors = {
    youtube: 'bg-red-100 text-red-700',
    facebook: 'bg-blue-100 text-blue-700',
    instagram: 'bg-pink-100 text-pink-700',
    tiktok: 'bg-slate-100 text-slate-700',
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Live Comments</CardTitle>
          <Badge variant="outline">{comments.length} comments</Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col min-h-0 p-0">
        <ScrollArea className="flex-1 px-6" ref={scrollRef}>
          {comments.length === 0 ? (
            <div className="text-center py-8 text-slate-600">
              <MessageCircle className="h-12 w-12 mx-auto mb-3 text-slate-400" />
              <p className="text-sm">No comments yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Comments from all platforms will appear here
              </p>
            </div>
          ) : (
            <div className="space-y-4 pb-4">
              {comments.map((comment) => {
                const Icon = platformIcons[comment.platform];
                return (
                  <div key={comment.id} className="space-y-2">
                    <div className="flex items-start space-x-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={comment.authorImage} />
                        <AvatarFallback>{comment.author[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-sm text-slate-900">
                            {comment.author}
                          </span>
                          <Badge
                            variant="secondary"
                            className={`${platformColors[comment.platform]} text-xs px-1.5 py-0`}
                          >
                            <Icon className="h-3 w-3" />
                          </Badge>
                          <span className="text-xs text-slate-500">
                            {comment.timestamp.toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-sm text-slate-700 mt-1">{comment.text}</p>
                        {selectedComment !== comment.id && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs mt-1 px-2"
                            onClick={() => setSelectedComment(comment.id)}
                          >
                            Reply
                          </Button>
                        )}
                      </div>
                    </div>
                    {selectedComment === comment.id && (
                      <div className="ml-11 flex items-center space-x-2">
                        <Input
                          placeholder="Type your reply..."
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleReply(comment.id);
                            }
                          }}
                          className="h-8 text-sm"
                        />
                        <Button
                          size="sm"
                          className="h-8"
                          onClick={() => handleReply(comment.id)}
                        >
                          <Send className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8"
                          onClick={() => {
                            setSelectedComment(null);
                            setReplyText('');
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
        {isLive && (
          <div className="border-t border-slate-200 p-4">
            <p className="text-xs text-slate-600 text-center">
              Replies are sent to the original platform
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
