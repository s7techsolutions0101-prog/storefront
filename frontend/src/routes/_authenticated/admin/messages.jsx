import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { MessageSquare, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, ErrorMessage, LoadingSpinner } from "@/components/common/States";
import { MessageStatusBadge } from "@/components/common/StatusBadge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger, } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/api";
import { messageStatuses, messageStatusLabel } from "@/lib/orders";
import { formatDate } from "@/lib/site";
export const Route = createFileRoute("/_authenticated/admin/messages")({
    component: AdminMessages,
});
function AdminMessages() {
    const queryClient = useQueryClient();
    const messages = useQuery({
        queryKey: ["admin", "messages"],
        queryFn: async () => {
            const { data, error } = await api
                .from("contact_messages")
                .select("id, name, email, phone, subject, message, status, created_at")
                .order("created_at", { ascending: false })
                .limit(500);
            if (error)
                throw error;
            return data;
        },
    });
    const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin"] });
    const setStatus = useMutation({
        mutationFn: async ({ id, status }) => {
            const { error } = await api.from("contact_messages").update({ status }).eq("id", id);
            if (error)
                throw error;
        },
        onSuccess: async () => {
            await refresh();
            toast.success("Message status updated.");
        },
        onError: () => toast.error("We couldn't update the message."),
    });
    const remove = useMutation({
        mutationFn: async (id) => {
            const { error } = await api.from("contact_messages").delete().eq("id", id);
            if (error)
                throw error;
        },
        onSuccess: async () => {
            await refresh();
            toast.success("Message deleted.");
        },
        onError: () => toast.error("We couldn't delete the message."),
    });
    return (<div>
      <h1 className="text-3xl font-semibold text-forest">Messages</h1>
      <p className="mt-1 text-sm text-muted-foreground">Enquiries sent through the contact form, newest first.</p>
      <div className="mt-6">
        {messages.isPending ? (<LoadingSpinner />) : messages.isError ? (<ErrorMessage action={<Button variant="outline" size="sm" onClick={() => void messages.refetch()}>Try again</Button>}>
            We couldn't load the messages.
          </ErrorMessage>) : messages.data.length === 0 ? (<EmptyState icon={<MessageSquare aria-hidden="true"/>} title="No messages yet">
            Messages from the contact page will appear here.
          </EmptyState>) : (<ul className="space-y-4">
            {messages.data.map((item) => (<li key={item.id} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-sans text-base font-semibold text-foreground">{item.subject}</h2>
                    <p className="text-sm text-muted-foreground">
                      {item.name} ·{" "}
                      <a href={`mailto:${item.email}`} className="text-primary hover:underline">{item.email}</a>
                      {item.phone ? ` · ${item.phone}` : ""} · {formatDate(item.created_at)}
                    </p>
                  </div>
                  <MessageStatusBadge status={item.status}/>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground">{item.message}</p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Select value={item.status} onValueChange={(value) => setStatus.mutate({ id: item.id, status: value })}>
                    <SelectTrigger className="h-9 w-40 bg-background" aria-label="Message status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {messageStatuses.map((value) => (<SelectItem key={value} value={value}>{messageStatusLabel[value]}</SelectItem>))}
                    </SelectContent>
                  </Select>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                        <Trash2 aria-hidden="true"/> Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete this message?</AlertDialogTitle>
                        <AlertDialogDescription>
                          The message from {item.name} will be removed for good.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => remove.mutate(item.id)}>Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </li>))}
          </ul>)}
      </div>
    </div>);
}
