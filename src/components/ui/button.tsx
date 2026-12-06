import { motion, type HTMLMotionProps } from "framer-motion";
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        vault: "bg-primary text-primary-foreground hover:bg-primary/85 shadow-vault font-semibold",
        tile: "border border-border bg-card text-foreground hover:bg-accent hover:border-primary/40",
        dock: "text-muted-foreground hover:text-foreground hover:bg-secondary data-[active=true]:text-primary data-[active=true]:bg-primary/10",
        reward: "bg-gold/10 text-gold border border-gold/20 hover:bg-gold/20",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const classes = cn(buttonVariants({ variant, size, className }));
    if (asChild) return <Slot className={classes} ref={ref} {...props} />;
    return (
      <motion.button
        className={classes}
        ref={ref}
        whileHover={props.disabled ? {} : { y: -2 }}
        whileTap={props.disabled ? {} : { scale: 0.96, y: 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 24, mass: 0.6 }}
        {...(props as unknown as HTMLMotionProps<"button">)}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
