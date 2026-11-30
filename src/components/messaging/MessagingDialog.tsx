//src/components/messaging/MessagingDialog.tsx
import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { MessageSquare, Users } from "lucide-react";
import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { useMessages } from "@/hooks/useMessages";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface MessagingDialogProps {
  isOpen: boolean;
  onClose: () => void;
  workerId?: string;
  workerUserId?: string;
  workerName?: string;
}

export function MessagingDialog({
  isOpen,
  onClose,
  workerId,
  workerUserId,
  workerName,
}: MessagingDialogProps) {
  console.log('🔴 MessagingDialog rendering - isOpen:', isOpen);
  console.log('🔴 MessagingDialog props:', { workerId, workerUserId, workerName });

  const [newMessage, setNewMessage] = useState("");
  const [selectedRecipient, setSelectedRecipient] = useState<{
    id: string;
    userId: string;
    name: string;
  } | null>(null);
  
  const { user } = useAuth();
  
  // Fetch user's bookings to get people they can message
  const [availableRecipients, setAvailableRecipients] = useState<any[]>([]);
  
    useEffect(() => {
    const fetchRecipients = async () => {
      if (!user?.id) return;
      
      try {
        // 🔴 Fetch client bookings AND worker bookings (in case they are a worker)
        const [clientRes, workerRes] = await Promise.all([
          fetch(`https://one2fingers-backend.onrender.com/api/bookings/user/${user.id}`),
          fetch(`https://one2fingers-backend.onrender.com/api/bookings/worker/${user.id}`)
        ]);
        
        let allRecipients: any[] = [];

        if (clientRes.ok) {
          const data = await clientRes.json();
          if (data.success) {
            data.bookings.forEach((booking: any) => {
              if (booking.worker_id && booking.worker_name) {
                if (!allRecipients.find(w => w.id === booking.worker_id)) {
                  allRecipients.push({
                    id: booking.worker_id,
                    userId: '', // We will fetch this when they click it
                    name: booking.worker_name,
                    type: 'worker'
                  });
                }
              }
            });
          }
        }

        // If they are a worker, they also have clients they can message
        if (workerRes.ok) {
          const data = await workerRes.json();
          if (data.success) {
            data.bookings.forEach((booking: any) => {
              if (booking.client_id && booking.client_name) {
                 if (!allRecipients.find(c => c.id === booking.client_id)) {
                  allRecipients.push({
                    id: booking.client_id,
                    userId: booking.client_id, // For clients, id is the userId
                    name: booking.client_name,
                    type: 'client'
                  });
                 }
              }
            });
          }
        }

        setAvailableRecipients(allRecipients);
      } catch (error) {
        console.error('Error fetching recipients:', error);
      }
    };
    
    if (isOpen) {
      fetchRecipients();
    }
  }, [isOpen, user?.id]);
    

  // Set initial recipient if provided
   useEffect(() => {
    const fetchWorkerUserId = async () => {
      if (workerId && workerName) {
        let finalUserId = workerUserId;
        
        // If we don't have the userId (e.g., from the homepage card), fetch it
        if (!finalUserId) {
          try {
            const res = await fetch(`https://one2fingers-backend.onrender.com/api/workers/${workerId}`);
            if (res.ok) {
              const data = await res.json();
              if (data.success && data.worker) {
                finalUserId = data.worker.user_id;
              }
            }
          } catch (err) {
            console.error("Failed to fetch worker user ID:", err);
          }
        }

        setSelectedRecipient({
          id: workerId,
          userId: finalUserId || '',
          name: workerName
        });
      }
    };

    if (isOpen) {
      fetchWorkerUserId();
    }
  }, [isOpen, workerId, workerUserId, workerName]);
  
  const { messages, isLoading, sendMessage, refreshMessages } = useMessages({
    userId: user?.id || "",
    workerId: selectedRecipient?.id || "",
    workerUserId: selectedRecipient?.userId || "",
    workerName: selectedRecipient?.name || "",
  });

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('🔴 Send button clicked');
    console.log('🔴 User:', user?.id);
    console.log('🔴 New message:', newMessage);
    console.log('🔴 Selected recipient:', selectedRecipient);
    
    if (!user || !newMessage.trim() || !selectedRecipient) {
      console.log('❌ Cannot send - missing user, message, or recipient');
      return;
    }

    console.log('🟢 Attempting to send message...');
    console.log('🟢 Recipient:', selectedRecipient);
    
    try {
      await sendMessage(newMessage);
      console.log('✅ Message sent successfully');
      setNewMessage("");
    } catch (error) {
      console.error('❌ Failed to send message:', error);
    }
  };
  
  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            {selectedRecipient ? `Chat with ${selectedRecipient.name}` : "Messages"}
          </DialogTitle>
        </DialogHeader>

        {/* Recipient Selection */}
        {!selectedRecipient && availableRecipients.length > 0 && (
          <div className="mb-4">
            <label className="text-sm font-medium mb-2 block">Select recipient:</label>
            <Select onValueChange={(value) => {
              const recipient = availableRecipients.find(r => r.id === value);
              if (recipient) {
                setSelectedRecipient({
                  id: recipient.id,
                  userId: '',
                  name: recipient.name
                });
              }
            }}>
              <SelectTrigger>
                <SelectValue placeholder="Choose who to message" />
              </SelectTrigger>
              <SelectContent>
                {availableRecipients.map((recipient) => (
                  <SelectItem key={recipient.id} value={recipient.id}>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      {recipient.name} ({recipient.type})
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {selectedRecipient ? (
          <>
            <MessageList messages={messages} currentUserId={user?.id} />
            <MessageInput
              value={newMessage}
              onChange={setNewMessage}
              onSubmit={handleSendMessage}
              isLoading={isLoading}
            />
          </>
        ) : (
          <div className="text-center py-8">
            <Users className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 mb-2">No recipient selected</p>
            <p className="text-sm text-gray-500">
              {availableRecipients.length > 0 
                ? "Select someone from the dropdown above to start chatting"
                : "You don't have any active bookings to message yet"}
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
