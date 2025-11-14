// JSX version
import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";

export default function ChatInterface() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isFirstMessage, setIsFirstMessage] = useState(true);
  const recognitionRef = useRef(null);
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const animationControls = useAnimation();

  // Check if mobile on component mount and window resize
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    // Initial check
    checkIfMobile();
    
    // Add event listener for window resize
    window.addEventListener('resize', checkIfMobile);
    
    // Cleanup
    return () => window.removeEventListener('resize', checkIfMobile);
  }, []);

  // Initialize speech recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => prev + (prev ? ' ' : '') + transcript);
      };

      recognitionRef.current.onend = () => {
        if (isListening) {
          stopListening();
        }
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        stopListening();
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const toggleListening = async () => {
    if (isListening) {
      stopListening();
    } else {
      await startListening();
    }
  };

  const startListening = async () => {
    if (recognitionRef.current) {
      try {
        await recognitionRef.current.start();
        setIsListening(true);
        // Start the animation
        await animationControls.start({
          scale: [1, 1.2, 1],
          transition: {
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut'
          }
        });
      } catch (e) {
        console.error('Speech recognition error:', e);
        setIsListening(false);
      }
    } else {
      console.warn('Speech recognition not supported');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    // Stop the animation and reset to initial state
    animationControls.start({
      scale: 1,
      transition: { duration: 0.2 }
    });
    setIsListening(false);
  };

  const speak = (text) => {
    if (isListening) {
      stopListening();
    }
    const utter = new SpeechSynthesisUtterance(text);
    speechSynthesis.speak(utter);
  };

  const handleSend = () => {
    if (!input.trim()) return;
    
    // If this is the first message, trigger the animation
    if (isFirstMessage) {
      setIsFirstMessage(false);
    }
    
    const newMessage = { text: input, sender: "user" };
    setMessages([...messages, newMessage]);
    setInput("");
    
    // Simulate bot response after a short delay
    setTimeout(() => {
      setMessages(prev => [...prev, { 
        text: "I'm a bot response. How can I help you today?", 
        sender: "bot" 
      }]);
    }, 1000);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMessages(prev => [...prev, { 
        text: `📎 Uploaded: ${file.name}`, 
        sender: "user" 
      }]);
    }
  };

  // Handle mobile keyboard and auto-scroll
  useEffect(() => {
    const handleResize = () => {
      // If mobile keyboard is open, move the input up
      if (isMobile && window.innerHeight < window.outerHeight * 0.8) {
        document.documentElement.style.setProperty('--keyboard-height', `${window.outerHeight - window.innerHeight}px`);
      } else {
        document.documentElement.style.setProperty('--keyboard-height', '0px');
      }
    };

    // Initial check
    handleResize();

    // Add event listeners
    window.addEventListener('resize', handleResize);
    
    // Auto-scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

    return () => {
      window.removeEventListener('resize', handleResize);
      document.documentElement.style.setProperty('--keyboard-height', '0px');
    };
  }, [messages, isMobile]);

  return (
    <motion.div 
      ref={chatContainerRef}
      className={`fixed left-0 right-0 flex flex-col items-center p-2 sm:p-4 pointer-events-none transition-transform duration-300 ease-in-out ${
        isFirstMessage ? 'h-screen mt-20 justify-center' : 'bottom-0 justify-end'
      }`}
      initial={false}
      animate={{
        transform: isMobile ? 'translateY(calc(-1 * var(--keyboard-height, 0px)))' : 'none',
        paddingBottom: isMobile ? 'calc(1rem + var(--keyboard-height, 0px))' : '1rem',
        transition: isFirstMessage ? { duration: 0.3 } : {}
      }}
      transition={{
        type: 'spring',
        damping: 25,
        stiffness: 200
      }}
    >
      {/* Messages container */}
      <motion.div 
        className={`w-full max-w-2xl mb-2 sm:mb-4 overflow-y-auto pointer-events-auto custom-scrollbar ${
          isFirstMessage ? 'opacity-0 h-0' : 'opacity-100 max-h-[50vh] sm:max-h-[60vh]'
        }`}
        initial={false}
        animate={{
          maxHeight: isFirstMessage ? '0' : (isMobile ? 'calc(50vh - var(--keyboard-height, 0px))' : '50vh'),
          opacity: isFirstMessage ? 0 : 1,
          marginBottom: isFirstMessage ? 0 : (isMobile ? '0.5rem' : '0.5rem')
        }}
        transition={{
          duration: 0.3,
          ease: 'easeInOut'
        }}
      >
        <div className="space-y-2 px-2 sm:px-0">
          {messages.map((msg, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-3 text-sm sm:text-base rounded-2xl max-w-[90%] sm:max-w-[80%] ${
                msg.sender === "user" 
                  ? "ml-auto bg-blue-500 text-white" 
                  : "mr-auto bg-gray-200 text-gray-800"
              }`}
            >
              {msg.text}
            </motion.div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </motion.div>

      {/* Input Bar */}
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: messages.length * 0.1 }}
        className="w-full max-w-2xl bg-black text-white rounded-2xl p-2 sm:p-4 flex items-center gap-2 sm:gap-4 shadow-2xl pointer-events-auto border border-gray-700"
      >

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          className="hidden"
          accept="image/*, .pdf, .doc, .docx"
          id="file-upload"
        />

        <label 
          htmlFor="file-upload"
          className="p-1.5 sm:p-2 hover:bg-gray-800 rounded-full transition-colors cursor-pointer"
          aria-label="Attach file"
          title="Attach file"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
          </svg>
        </label>

        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type your message..."
          className="flex-1 bg-transparent outline-none text-sm sm:text-base"
        />

        {input.trim() ? (
          <button
            onClick={handleSend}
            className="p-1.5 sm:p-2 rounded-full font-semibold transition-colors bg-white text-black hover:bg-gray-200"
            aria-label="Send message"
            title="Send message"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 1.414L10.586 9H7a1 1 0 100 2h3.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        ) : (
          <motion.button 
            onClick={toggleListening}
            className={`p-1.5 sm:p-2 rounded-full transition-colors ${isListening ? 'bg-red-500' : 'hover:bg-gray-800'}`}
            aria-label={isListening ? 'Stop listening' : 'Start speaking'}
            title={isListening ? 'Stop listening' : 'Start speaking'}
            animate={{
              scale: isListening ? [1, 1.1, 1] : 1,
              backgroundColor: isListening ? ['#ef4444', '#dc2626', '#ef4444'] : 'transparent',
              transition: isListening ? {
                duration: 1.5,
                repeat: Infinity,
                ease: 'easeInOut'
              } : { duration: 0.2 }
            }}
          >
            <motion.div
              animate={{
                scale: isListening ? [1, 1.2, 1] : 1,
                transition: isListening ? {
                  duration: 1.5,
                  repeat: Infinity,
                  ease: 'easeInOut'
                } : { duration: 0.2 }
              }}
            >
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className="h-5 w-5" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" 
                />
              </svg>
            </motion.div>
            <AnimatePresence>
              {isListening && (
                <motion.div 
                  className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{
                    scale: [1, 1.5, 1],
                    opacity: [0.7, 1, 0.7],
                  }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: 'easeInOut'
                  }}
                />
              )}
            </AnimatePresence>
          </motion.button>
        )}
      </motion.div>
    </motion.div>
  );
}