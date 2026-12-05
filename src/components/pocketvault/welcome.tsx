import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';

const choices = [
  ['budget', 'Make my money last through the month'],
  ['pause', 'Think twice about a purchase'],
  ['goals', 'Save for something specific'],
  ['expense', 'See where my money goes'],
] as const;

export type FirstAction = typeof choices[number][0] | 'explore';

export function Welcome({ choose }: { choose: (action: FirstAction) => void }) {
  return (
    <Dialog open onOpenChange={open => { if (!open) choose('explore'); }}>
      <DialogContent className="modal-content">
        <DialogTitle>What would make money feel easier right now?</DialogTitle>
        <DialogDescription>Choose a place to start. You can explore the rest anytime.</DialogDescription>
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
