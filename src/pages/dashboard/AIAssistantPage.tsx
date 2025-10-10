import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/registry/new-york-v4/ui/card';
import { Button } from '@/registry/new-york-v4/ui/button';
import { Input } from '@/registry/new-york-v4/ui/input';
import { ScrollArea } from '@/registry/new-york-v4/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/registry/new-york-v4/ui/avatar';
import { Badge } from '@/registry/new-york-v4/ui/badge';
import {
  Bot,
  Send,
  User,
  Sparkles,
  Code,
  BookOpen,
  Briefcase,
  Lightbulb,
} from 'lucide-react';
import { toast } from 'sonner';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  type?: 'text' | 'suggestion';
}

const AIAssistantPage: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: "Bonjour ! Je suis votre assistant IA Mentor. Je peux vous aider avec des conseils de carrière, des explications techniques, des suggestions d'apprentissage, et bien plus encore. Comment puis-je vous assister aujourd'hui ?",
      sender: 'ai',
      timestamp: new Date(),
    }
  ]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: newMessage,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setNewMessage('');
    setIsLoading(true);

    // Simulate AI response (replace with actual AI integration)
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: generateAIResponse(newMessage),
        sender: 'ai',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiResponse]);
      setIsLoading(false);
    }, 1000 + Math.random() * 2000); // Random delay between 1-3 seconds
  };

  const generateAIResponse = (userInput: string): string => {
    const input = userInput.toLowerCase();

    if (input.includes('react') || input.includes('javascript') || input.includes('code')) {
      return "Excellente question sur le développement ! Pour maîtriser React, je recommande de commencer par les concepts fondamentaux : les composants, les props, le state, et les hooks. Avez-vous des difficultés spécifiques avec un concept particulier ?";
    }

    if (input.includes('carrière') || input.includes('emploi') || input.includes('job')) {
      return "Pour votre carrière, concentrez-vous sur le développement continu de vos compétences. Créez un portfolio solide, contribuez à des projets open source, et networkez activement. Quels sont vos objectifs professionnels ?";
    }

    if (input.includes('apprendre') || input.includes('formation') || input.includes('cours')) {
      return "L'apprentissage continu est essentiel ! Je recommande d'utiliser des ressources comme freeCodeCamp, MDN Web Docs, ou les cours Udemy. La pratique régulière est plus importante que la théorie seule. Sur quoi souhaitez-vous vous concentrer ?";
    }

    if (input.includes('projet') || input.includes('portfolio')) {
      return "Les projets personnels sont parfaits pour démontrer vos compétences. Choisissez des technologies que vous aimez et résolvez des problèmes réels. Commencez petit et itérez. Avez-vous une idée de projet en tête ?";
    }

    return "C'est une question intéressante ! Pourriez-vous me donner plus de détails sur ce qui vous préoccupe ? Je peux vous aider avec des conseils techniques, des stratégies d'apprentissage, ou des orientations professionnelles.";
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickSuggestions = [
    { icon: Code, text: "Aide avec React", category: "Technique" },
    { icon: Briefcase, text: "Conseils carrière", category: "Professionnel" },
    { icon: BookOpen, text: "Ressources apprentissage", category: "Éducation" },
    { icon: Lightbulb, text: "Idées de projets", category: "Créatif" },
  ];

  return (
    <div className="flex h-[calc(100vh-12rem)] gap-6">
      {/* Main Chat Area */}
      <Card className="flex-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-6 w-6 text-primary" />
            Assistant IA Mentor
            <Badge variant="secondary" className="ml-auto">
              <Sparkles className="h-3 w-3 mr-1" />
              IA
            </Badge>
          </CardTitle>
        </CardHeader>

        <CardContent className="p-0 flex flex-col h-[calc(100%-5rem)]">
          {/* Messages */}
          <ScrollArea className="flex-1 p-6">
            <div className="space-y-6">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-4 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {message.sender === 'ai' && (
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        <Bot className="h-5 w-5" />
                      </AvatarFallback>
                    </Avatar>
                  )}

                  <div className={`max-w-[70%] ${message.sender === 'user' ? 'order-first' : ''}`}>
                    <div
                      className={`rounded-lg px-4 py-3 ${
                        message.sender === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      }`}
                    >
                      <p className="text-sm leading-relaxed">{message.content}</p>
                    </div>
                    <div className={`flex items-center gap-2 mt-2 text-xs text-muted-foreground ${
                      message.sender === 'user' ? 'justify-end' : 'justify-start'
                    }`}>
                      <span>{message.timestamp.toLocaleTimeString('fr-FR', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}</span>
                    </div>
                  </div>

                  {message.sender === 'user' && (
                    <Avatar className="h-10 w-10">
                      <AvatarFallback>
                        <User className="h-5 w-5" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-4 justify-start">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      <Bot className="h-5 w-5" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-muted rounded-lg px-4 py-3">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {/* Message Input */}
          <div className="p-6 border-t">
            <div className="flex gap-3">
              <Input
                placeholder="Posez votre question à l'assistant IA..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1"
                disabled={isLoading}
              />
              <Button
                onClick={handleSendMessage}
                disabled={!newMessage.trim() || isLoading}
                size="icon"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Suggestions Sidebar */}
      <Card className="w-80">
        <CardHeader>
          <CardTitle className="text-lg">Suggestions rapides</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {quickSuggestions.map((suggestion, index) => (
              <Button
                key={index}
                variant="outline"
                className="w-full justify-start h-auto p-4"
                onClick={() => setNewMessage(suggestion.text)}
              >
                <div className="flex items-center gap-3">
                  <suggestion.icon className="h-5 w-5 text-primary" />
                  <div className="text-left">
                    <p className="font-medium text-sm">{suggestion.text}</p>
                    <p className="text-xs text-muted-foreground">{suggestion.category}</p>
                  </div>
                </div>
              </Button>
            ))}
          </div>

          <div className="mt-6 p-4 bg-muted rounded-lg">
            <h4 className="font-medium text-sm mb-2">💡 Conseil du jour</h4>
            <p className="text-xs text-muted-foreground">
              La meilleure façon d'apprendre est de pratiquer régulièrement.
              Consacrez du temps chaque jour à coder, même si c'est seulement 30 minutes.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AIAssistantPage;