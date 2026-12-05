import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';

import { choices, type FirstAction } from '@/lib/pocketvault/focus';

export function Welcome({ choose, cancel }: { choose: (action: FirstAction) => void; cancel?: () => void }) {
  return (
    <Dialog open onOpenChange={open => { if (!open) { if (cancel) cancel(); else choose('explore'); } }}>
      <DialogContent className="modal-content">
        <DialogTitle>{cancel ? 'Change my focus' : 'What would make money feel easier right now?'}</DialogTitle>
        <DialogDescription>{cancel ? 'Choose what to show first on Today.' : 'Choose a place to start. You can explore the rest anytime.'}</DialogDescription>
        <div className="grid gap-3">
          {choices.map(([action, label]) => (
            <Button key={action} variant="outline" className="h-auto justify-start whitespace-normal py-3 text-left" onClick={() => choose(action)}>
              {label}
            </Button>
          ))}
          <Button variant="ghost" onClick={() => choose('explore')}>Explore on my own</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
