
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MessageSquare, Send, Bot, User, HelpCircle, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { getBranding, getFaqKnowledgeBase } from "@/lib/storage";
import type { FaqItem } from "@/lib/data";
import { Card, CardContent, CardHeader } from "./ui/card";

interface Message {
  id: string;
  text: string;
  isUser: boolean;
}

const getBotResponse = (userInput: string, knowledgeBase: FaqItem[], universityName: string): string => {
    const lowerInput = userInput.toLowerCase().trim();

    // 1. Check for greetings
    const greetings = ['hello', 'hi', 'hey', 'good morning', 'good afternoon'];
    if (greetings.some(greeting => lowerInput.startsWith(greeting))) {
        return `Hello! How can I assist you with ${universityName} services today?`;
    }

    // 2. Check for an exact question match (case-insensitive)
    const exactMatch = knowledgeBase.find(item => item.question.toLowerCase() === lowerInput);
    if (exactMatch) {
        return exactMatch.answer.replace('{universityName}', universityName);
    }
    
    // 3. Check for keyword matches
    for (const item of knowledgeBase) {
        if (item.keywords.some(keyword => lowerInput.includes(keyword.toLowerCase()))) {
            return item.answer.replace('{universityName}', universityName);
        }
    }

    // 4. Default response
    return "I'm sorry, I don't have information about that. Please try asking a different question, or select one of the options below.";
};

export function FaqChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isBotTyping, setIsBotTyping] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [universityName, setUniversityName] = useState("NetLink University");
  const [knowledgeBase, setKnowledgeBase] = useState<FaqItem[]>([]);
  const [availableQuestions, setAvailableQuestions] = useState<FaqItem[]>([]);
  const [showQuestions, setShowQuestions] = useState(true);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const branding = getBranding();
    const kb = getFaqKnowledgeBase();
    setUniversityName(branding.name);
    setKnowledgeBase(kb);
    if(messages.length === 0) {
       setAvailableQuestions(kb);
    }
  }, [messages.length]);

  const initializeChat = useCallback(() => {
    if(messages.length === 0) {
        setMessages([
          { id: `bot-${Date.now()}`, text: `Welcome to ${universityName}! I'm your virtual assistant. How can I help you today?`, isUser: false }
        ]);
        setAvailableQuestions(knowledgeBase);
        setShowQuestions(true);
    }
  }, [messages.length, universityName, knowledgeBase]);


  useEffect(() => {
    if (isOpen) {
      initializeChat();
    }
  }, [isOpen, initializeChat]);

  useEffect(() => {
    if (scrollAreaRef.current) {
        const scrollEl = scrollAreaRef.current.querySelector("div");
        if(scrollEl) {
            scrollEl.scrollTo({
                top: scrollEl.scrollHeight,
                behavior: "smooth"
            });
        }
    }
  }, [messages, isBotTyping]);
  
  const handleSend = (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (textToSend.trim() === "" || !isClient) return;

    const userMessage: Message = { id: `user-${Date.now()}`, text: textToSend, isUser: true };
    setMessages(prev => [...prev, userMessage]);
    
    setShowQuestions(false);
    setIsBotTyping(true);
    setInput("");

    setTimeout(() => {
      const botResponseText = getBotResponse(textToSend, knowledgeBase, universityName);
      const botMessageId = `bot-${Date.now()}`;
      
      setMessages(prev => [...prev, { id: botMessageId, text: "", isUser: false }]);

      let charIndex = 0;
      const typingInterval = setInterval(() => {
          if(charIndex < botResponseText.length) {
              setMessages(prev => prev.map(msg => 
                  msg.id === botMessageId ? {...msg, text: botResponseText.substring(0, charIndex + 1)} : msg
              ));
              charIndex++;
          } else {
              clearInterval(typingInterval);
              setIsBotTyping(false);
              setAvailableQuestions(prev => prev.filter(q => q.question.toLowerCase() !== textToSend.toLowerCase()));
              setShowQuestions(true);
          }
      }, 20);
    }, 500);
  };


  if (!isClient) {
    return null;
  }

  return (
    <>
      <Button
        className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg z-50 bg-primary hover:bg-primary/90 transition-all duration-300 hover:scale-105 active:scale-100"
        size="icon"
        onClick={() => setIsOpen(true)}
      >
        <HelpCircle className="h-8 w-8" />
        <span className="sr-only">Open FAQ Chatbot</span>
      </Button>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent className="flex flex-col w-full sm:max-w-md bg-background/95 backdrop-blur-sm p-0">
          <SheetHeader className="p-6 pb-4 border-b">
            <SheetTitle className="flex items-center gap-3 text-xl">
                <div className="p-2 bg-primary/20 rounded-full">
                    <Bot className="text-primary" />
                </div>
                 FAQ Assistant
            </SheetTitle>
            <SheetDescription>
              Your friendly guide to {universityName}.
            </SheetDescription>
          </SheetHeader>
          <ScrollArea className="flex-1 px-4" ref={scrollAreaRef}>
              <div className="space-y-6 py-6">
                {messages.map((message, index) => (
                  <div key={message.id} 
                    className={cn(
                        "flex items-start gap-3 max-w-[85%] animate-in fade-in-25 slide-in-from-bottom-4 duration-300", 
                        message.isUser ? "ml-auto flex-row-reverse" : "mr-auto"
                    )}
                    style={{animationDelay: `${index * 50}ms`}}
                  >
                    <Avatar className={cn("h-8 w-8 shadow-sm shrink-0", message.isUser ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground")}>
                        <AvatarFallback>{message.isUser ? <User size={18}/> : <Bot size={18}/>}</AvatarFallback>
                    </Avatar>
                    <div 
                        className={cn(
                            "rounded-2xl p-3 text-sm shadow-md", 
                             message.isUser ? "rounded-br-none bg-primary text-primary-foreground" : "rounded-bl-none bg-card text-card-foreground border"
                        )}
                    >
                      {message.text}
                       {isBotTyping && !message.isUser && index === messages.length - 1 && (
                        <span className="inline-block w-1 h-4 bg-foreground/70 ml-1 animate-pulse" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
             <div className="px-6 py-4 border-t bg-background/70">
                {showQuestions && availableQuestions.length > 0 && !isBotTyping && (
                    <div className="space-y-3 animate-in fade-in duration-500 mb-4">
                        <p className="text-sm font-semibold text-center text-muted-foreground">Or ask a common question</p>
                        <ScrollArea className="h-[150px] pr-3">
                        <div className="flex flex-col gap-2">
                            {availableQuestions.map((item, i) => (
                                <Button key={i} variant="outline" size="sm" onClick={() => handleSend(item.question)} disabled={isBotTyping} className="w-full justify-start text-left h-auto py-2 bg-background/70 hover:bg-background transition-all duration-200 group">
                                    <HelpCircle className="mr-3 h-4 w-4 shrink-0 text-primary/80 transition-transform duration-300 group-hover:rotate-12" />
                                    <span className="flex-1 whitespace-normal text-muted-foreground group-hover:text-foreground">{item.question}</span>
                                </Button>
                            ))}
                        </div>
                        </ScrollArea>
                    </div>
                )}
                <div className="flex items-center gap-2">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Ask a question..."
                    className="bg-background focus:bg-white"
                    disabled={isBotTyping}
                  />
                  <Button onClick={() => handleSend()} size="icon" className="shrink-0" disabled={isBotTyping || !input.trim()}>
                    <Send className="h-4 w-4" />
                    <span className="sr-only">Send</span>
                  </Button>
                </div>
            </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
