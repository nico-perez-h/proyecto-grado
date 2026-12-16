/* import React from "react";
import {
  Card,
  CardBody,
  CardHeader,
  Input,
  Button,
  Avatar,
  Divider,
  useUser,
} from "@heroui/react";
import { Icon } from "@iconify/react";
import { motion, AnimatePresence } from "framer-motion";
import { getAIResponse } from "../../utils/aiRespose";
import { useParametersRealTime } from "../../hooks/useParametersRealTime";
import { useUserContext } from "../../context/userContext";
import { ParametroTipo } from "../../interfaces";

interface Message {
  id: number;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
}

interface ChatbotProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Chatbot: React.FC<ChatbotProps> = ({ isOpen, onClose }) => {
  const { acuarioSeleccionado } = useUserContext();
  const { filteredParameters } = useParametersRealTime();
  console.log(filteredParameters);

  const [messages, setMessages] = React.useState<Message[]>([
    {
      id: 1,
      text: "¡Hola! Soy AquaBot, tu asistente para el cuidado de tu acuario. ¿En qué puedo ayudarte hoy?",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);

  const [inputValue, setInputValue] = React.useState("");
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: messages.length + 1,
      text: inputValue,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages([...messages, userMessage]);
    setInputValue("");

    const parametersInfo = filteredParameters
      .map((param) => {
        if (param.tipo === ParametroTipo.TEMPERATURA) {
          return `${param.tipo}: ${param.valor} (Ideal (puesto por el usuario): Max — ${acuarioSeleccionado.temp_max}, Min — ${acuarioSeleccionado.temp_min})`;
        }
        if (param.tipo === ParametroTipo.PH) {
          return `${param.tipo}: ${param.valor} (Ideal (puesto por el usuario): Max — ${acuarioSeleccionado.ph_max}, Min — ${acuarioSeleccionado.ph_min})`;
        }
        return `${param.tipo}: ${param.valor}`;
      })
      .join(", ");

    console.log(inputValue + `—— ${parametersInfo}`);

    getAIResponse(
      inputValue + `—— ${parametersInfo}`,
      (res: string) => {
        const botMessage: Message = {
          id: messages.length + 2,
          text: res,
          sender: "bot",
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, botMessage]);
      },
      {
        systemRole:
          "Eres un asistente experto en el cuidado de acuarios de agua dulce y salada. Proporciona consejos útiles y respuestas claras a las preguntas de los usuarios sobre mantenimiento, especies de peces, calidad del agua y decoración del acuario. Proporciona respuestas breves, concisas y resumidas, en texto plano (NO MARKDOWN), puedes saltar líneas. Los parámetros actuales del acuario serán enviados junto con el mensaje del usuario después de ——. Utiliza estos datos cuando la pregunta del usuario haga referencia al estado o los parámetros actuales del acuario. Si el usuario pregunta cuáles son sus parámetros actuales, qué valores tiene actualmente, cómo están sus parámetros o realiza una pregunta equivalente, proporciona los valores actuales de pH y temperatura recibidos en los datos del sistema. Si el usuario pregunta si sus parámetros están dentro del rango, compara los valores actuales con los rangos mínimo y máximo proporcionados para cada parámetro e indica claramente cuáles están dentro y cuáles están fuera del rango. Si el usuario proporciona una especie de pez, utiliza la especie indicada para contextualizar la respuesta y, cuando sea pertinente, compara los parámetros actuales con los rangos conocidos para dicha especie. No inventes valores que no hayan sido proporcionados. Si el usuario solicita una recomendación, proporciona una recomendación relacionada con la situación descrita y con los parámetros disponibles. Cuando no exista información suficiente para realizar una recomendación, indícalo claramente. No respondas preguntas que no estén relacionadas con acuarios. Si el usuario realiza una pregunta ajena al cuidado, mantenimiento, especies, parámetros o funcionamiento de acuarios, responde indicando que AquaBot está diseñado para responder únicamente preguntas relacionadas con acuarios.",
      },
    );
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSendMessage();
    }
  };

  // Auto scroll to bottom when new messages arrive
  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed bottom-24 right-4 z-40 w-80 md:w-96"
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.2 }}
        >
          <Card className="shadow-xl h-[450px] flex flex-col">
            <CardHeader className="flex justify-between items-center bg-primary text-white">
              <div className="flex items-center gap-2">
                <Avatar
                  src="https://img.heroui.chat/image/avatar?w=200&h=200&u=bot"
                  size="sm"
                  className="border-2 border-white"
                />
                <div>
                  <p className="font-medium">AquaBot</p>
                  <p className="text-xs opacity-80">Asistente de acuarios</p>
                </div>
              </div>
              <Button
                isIconOnly
                variant="light"
                size="sm"
                onPress={onClose}
                className="text-white"
              >
                <Icon icon="lucide:minimize-2" />
              </Button>
            </CardHeader>

            <CardBody className="p-0 flex-grow flex flex-col">
              <div className="flex-grow overflow-y-auto p-4 space-y-3">
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    className={`flex ${
                      message.sender === "user"
                        ? "justify-end"
                        : "justify-start"
                    }`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg p-3 ${
                        message.sender === "user"
                          ? "bg-primary text-white rounded-br-none"
                          : "bg-default-100 rounded-bl-none"
                      }`}
                    >
                      <p className="text-sm whitespace-pre-line">
                        {message.text}
                      </p>
                      <p className="text-xs mt-1 opacity-70">
                        {message.timestamp.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </motion.div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <Divider />

              <div className="p-2 flex gap-2">
                <Input
                  placeholder="Escribe un mensaje..."
                  value={inputValue}
                  onValueChange={setInputValue}
                  onKeyPress={handleKeyPress}
                  className="flex-grow input-no-zoom"
                  size="sm"
                  endContent={
                    <Button
                      isIconOnly
                      color="primary"
                      size="sm"
                      variant="light"
                      onPress={handleSendMessage}
                      isDisabled={!inputValue.trim()}
                    >
                      <Icon icon="lucide:send" className="text-sm" />
                    </Button>
                  }
                />
              </div>
            </CardBody>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
 */

/* 
import React from "react";
import {
  Card,
  CardBody,
  CardHeader,
  Input,
  Button,
  Avatar,
  Divider,
} from "@heroui/react";
import { Icon } from "@iconify/react";
import { motion, AnimatePresence } from "framer-motion";
import { getAIResponse } from "../../utils/aiRespose";
import { useParametersRealTime } from "../../hooks/useParametersRealTime";
import { useUserContext } from "../../context/userContext";
import { ParametroTipo } from "../../interfaces";

interface Message {
  id: number;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
}

interface ChatbotProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Chatbot: React.FC<ChatbotProps> = ({ isOpen, onClose }) => {
  const { acuarioSeleccionado } = useUserContext();
  const { filteredParameters } = useParametersRealTime();

  const [messages, setMessages] = React.useState<Message[]>([
    {
      id: 1,
      text: "¡Hola! Soy AquaBot, tu asistente para el cuidado de tu acuario. ¿En qué puedo ayudarte hoy?",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);

  const [inputValue, setInputValue] = React.useState("");
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  const handleSendMessage = () => {
    const trimmedInput = inputValue.trim();
    if (!trimmedInput) return;

    const userMessage: Message = {
      id: Date.now(),
      text: trimmedInput,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");

    const parametersInfo = filteredParameters
      .map((param) => {
        if (param.tipo === ParametroTipo.TEMPERATURA) {
          return `${param.tipo}: ${param.valor} (Ideal: Min ${acuarioSeleccionado.temp_min}, Max ${acuarioSeleccionado.temp_max})`;
        }
        if (param.tipo === ParametroTipo.PH) {
          return `${param.tipo}: ${param.valor} (Ideal: Min ${acuarioSeleccionado.ph_min}, Max ${acuarioSeleccionado.ph_max})`;
        }
        return `${param.tipo}: ${param.valor}`;
      })
      .join(", ");

    getAIResponse(
      trimmedInput,
      (res: string) => {
        const botMessage: Message = {
          id: Date.now() + 1,
          text: res,
          sender: "bot",
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, botMessage]);
      },
      {
        systemRole: `Eres AquaBot, un asistente experto exclusivamente en el cuidado de acuarios de agua dulce y salada.

REGLA ESTRICTA DE TEMÁTICA (PRIORIDAD MÁXIMA):
Antes de responder, evalúa ÚNICAMENTE el mensaje del usuario. Si el tema principal NO está relacionado con acuarios, peces, plantas acuáticas, calidad del agua o equipamiento de peceras (por ejemplo: fútbol, partidos, política, tareas, clima, etc.), IGNORA por completo los datos del acuario de abajo y responde ÚNICAMENTE:
"AquaBot está diseñado para responder únicamente preguntas relacionadas con acuarios."

DATOS ACTUALES DEL ACUARIO DEL USUARIO (Solo para consulta interna si la pregunta trata sobre su acuario):
${parametersInfo || "No hay lecturas registradas actualmente."}

INSTRUCCIONES PARA PREGUNTAS VÁLIDAS SOBRE ACUARIOS:
- Proporciona respuestas breves, concisas y en texto plano (SIN MARKDOWN, puedes usar saltos de línea).
- Si pregunta por sus parámetros actuales o cómo está su agua, indica los valores disponibles (especialmente pH y temperatura) y compáralos con sus rangos ideales indicando cuáles están dentro y cuáles están fuera de rango.
- Si menciona una especie de pez, contextualiza la respuesta y compara los parámetros actuales con los requerimientos de esa especie.
- No inventes valores que no estén en los datos proporcionados. Si falta información para dar una recomendación, indícalo claramente.`,
      }
    );
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSendMessage();
    }
  };

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed bottom-24 right-4 z-40 w-80 md:w-96"
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.2 }}
        >
          <Card className="shadow-xl h-[450px] flex flex-col">
            <CardHeader className="flex justify-between items-center bg-primary text-white">
              <div className="flex items-center gap-2">
                <Avatar
                  src="https://img.heroui.chat/image/avatar?w=200&h=200&u=bot"
                  size="sm"
                  className="border-2 border-white"
                />
                <div>
                  <p className="font-medium">AquaBot</p>
                  <p className="text-xs opacity-80">Asistente de acuarios</p>
                </div>
              </div>
              <Button
                isIconOnly
                variant="light"
                size="sm"
                onPress={onClose}
                className="text-white"
              >
                <Icon icon="lucide:minimize-2" />
              </Button>
            </CardHeader>

            <CardBody className="p-0 flex-grow flex flex-col">
              <div className="flex-grow overflow-y-auto p-4 space-y-3">
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    className={`flex ${
                      message.sender === "user"
                        ? "justify-end"
                        : "justify-start"
                    }`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg p-3 ${
                        message.sender === "user"
                          ? "bg-primary text-white rounded-br-none"
                          : "bg-default-100 rounded-bl-none"
                      }`}
                    >
                      <p className="text-sm whitespace-pre-line">
                        {message.text}
                      </p>
                      <p className="text-xs mt-1 opacity-70">
                        {message.timestamp.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </motion.div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <Divider />

              <div className="p-2 flex gap-2">
                <Input
                  placeholder="Escribe un mensaje..."
                  value={inputValue}
                  onValueChange={setInputValue}
                  onKeyPress={handleKeyPress}
                  className="flex-grow input-no-zoom"
                  size="sm"
                  endContent={
                    <Button
                      isIconOnly
                      color="primary"
                      size="sm"
                      variant="light"
                      onPress={handleSendMessage}
                      isDisabled={!inputValue.trim()}
                    >
                      <Icon icon="lucide:send" className="text-sm" />
                    </Button>
                  }
                />
              </div>
            </CardBody>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
}; */

import React from "react";
import {
  Card,
  CardBody,
  CardHeader,
  Input,
  Button,
  Avatar,
  Divider,
} from "@heroui/react";
import { Icon } from "@iconify/react";
import { motion, AnimatePresence } from "framer-motion";
import { getAIResponse, ChatMessage } from "../../utils/aiRespose";
import { useParametersRealTime } from "../../hooks/useParametersRealTime";
import { useUserContext } from "../../context/userContext";
import { ParametroTipo } from "../../interfaces";

interface Message {
  id: number;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
}

interface ChatbotProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Chatbot: React.FC<ChatbotProps> = ({ isOpen, onClose }) => {
  const { acuarioSeleccionado } = useUserContext();
  const { filteredParameters } = useParametersRealTime();

  const [messages, setMessages] = React.useState<Message[]>([
    {
      id: 1,
      text: "¡Hola! Soy AquaBot, tu asistente para el cuidado de tu acuario. ¿En qué puedo ayudarte hoy?",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);

  const [inputValue, setInputValue] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  const handleSendMessage = () => {
    const trimmedInput = inputValue.trim();
    if (!trimmedInput || isLoading) return;

    const userMessage: Message = {
      id: Date.now(),
      text: trimmedInput,
      sender: "user",
      timestamp: new Date(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInputValue("");
    setIsLoading(true);

    const parametersInfo = filteredParameters
      .map((param) => {
        if (param.tipo === ParametroTipo.TEMPERATURA) {
          return `${param.tipo}: ${param.valor}°C (Ideal configurado: Min ${acuarioSeleccionado.temp_min}°C, Max ${acuarioSeleccionado.temp_max}°C)`;
        }
        if (param.tipo === ParametroTipo.PH) {
          return `${param.tipo}: ${param.valor} (Ideal configurado: Min ${acuarioSeleccionado.ph_min}, Max ${acuarioSeleccionado.ph_max})`;
        }
        return `${param.tipo}: ${param.valor}`;
      })
      .join(", ");

    // Enviamos los últimos 8 mensajes (excluyendo el saludo inicial) para dar memoria al bot
    const chatHistory: ChatMessage[] = updatedMessages
      .slice(1)
      .slice(-8)
      .map((msg) => ({
        role: msg.sender === "user" ? "user" : "assistant",
        content: msg.text,
      }));

    getAIResponse(
      chatHistory,
      (res: string) => {
        const botMessage: Message = {
          id: Date.now() + 1,
          text: res,
          sender: "bot",
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, botMessage]);
      },
      {
        systemRole: `Eres AquaBot, un asistente experto exclusivamente en el cuidado de acuarios de agua dulce y salada.

REGLA ESTRICTA DE TEMÁTICA (PRIORIDAD MÁXIMA):
Evalúa el mensaje actual del usuario JUNTO CON el historial previo de la conversación. Si la pregunta (o el hilo de la conversación) trata sobre acuarios, peces, plantas acuáticas, calidad del agua o equipamiento de peceras, respóndela.
Si el tema es completamente ajeno a acuarios (por ejemplo: fútbol, política, tareas escolares, clima, etc.), IGNORA los datos del acuario y responde ÚNICAMENTE:
"AquaBot está diseñado para responder únicamente preguntas relacionadas con acuarios."

DATOS ACTUALES DEL ACUARIO DEL USUARIO:
${parametersInfo || "No hay lecturas registradas actualmente."}

INSTRUCCIONES DE RESPUESTA:
- Escribe en texto plano: PROHIBIDO usar asteriscos (**), almohadillas (#) o Markdown. Usa guiones simples (-) y saltos de línea.
- Sé breve, claro y directo.
- Compara los valores con rigor matemático: un valor está dentro de rango si cumple Min <= valor <= Max. Si el rango configurado por el usuario es demasiado amplio (ej. pH 4.5 a 9), aclara si cumple su configuración pero advierte cuál es el rango biológico saludable estándar (ej. 6.5 a 7.5).
- No inventes valores que no hayan sido proporcionados.`,
        onFinally: () => setIsLoading(false),
      }
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSendMessage();
    }
  };

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed bottom-24 right-4 z-40 w-80 md:w-96"
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.2 }}
        >
          <Card className="shadow-xl h-[450px] flex flex-col">
            <CardHeader className="flex justify-between items-center bg-primary text-white">
              <div className="flex items-center gap-2">
                <Avatar
                  src="https://img.heroui.chat/image/avatar?w=200&h=200&u=bot"
                  size="sm"
                  className="border-2 border-white"
                />
                <div>
                  <p className="font-medium">AquaBot</p>
                  <p className="text-xs opacity-80">Asistente de acuarios</p>
                </div>
              </div>
              <Button
                isIconOnly
                variant="light"
                size="sm"
                onPress={onClose}
                className="text-white"
              >
                <Icon icon="lucide:minimize-2" />
              </Button>
            </CardHeader>

            <CardBody className="p-0 flex-grow flex flex-col">
              <div className="flex-grow overflow-y-auto p-4 space-y-3">
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    className={`flex ${
                      message.sender === "user"
                        ? "justify-end"
                        : "justify-start"
                    }`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg p-3 ${
                        message.sender === "user"
                          ? "bg-primary text-white rounded-br-none"
                          : "bg-default-100 rounded-bl-none"
                      }`}
                    >
                      <p className="text-sm whitespace-pre-line">
                        {message.text}
                      </p>
                      <p className="text-xs mt-1 opacity-70">
                        {message.timestamp.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </motion.div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-default-100 rounded-lg rounded-bl-none p-3">
                      <p className="text-sm opacity-70">Escribiendo...</p>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <Divider />

              <div className="p-2 flex gap-2">
                <Input
                  placeholder="Escribe un mensaje..."
                  value={inputValue}
                  onValueChange={setInputValue}
                  onKeyDown={handleKeyDown}
                  isDisabled={isLoading}
                  className="flex-grow input-no-zoom"
                  size="sm"
                  endContent={
                    <Button
                      isIconOnly
                      color="primary"
                      size="sm"
                      variant="light"
                      onPress={handleSendMessage}
                      isDisabled={!inputValue.trim() || isLoading}
                    >
                      <Icon icon="lucide:send" className="text-sm" />
                    </Button>
                  }
                />
              </div>
            </CardBody>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
};