"use client";

import * as React from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";

import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AnimatedFeatureSpotlight3DProps
  extends React.HTMLAttributes<HTMLElement> {
  preheaderIcon?: React.ReactNode;
  preheaderText: string;
  heading: React.ReactNode;
  description: string;
  buttonText: string;
  buttonProps?: ButtonProps;
  imageUrl: string;
  imageAlt?: string;
}

export const AnimatedFeatureSpotlight3D = React.forwardRef<
  HTMLElement,
  AnimatedFeatureSpotlight3DProps
>(
  (
    {
      className,
      preheaderIcon,
      preheaderText,
      heading,
      description,
      buttonText,
      buttonProps,
      imageUrl,
      imageAlt = "Feature image",
      ...props
    },
    ref,
  ) => {
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const rotateX = useTransform(y, [-100, 100], [15, -15]);
    const rotateY = useTransform(x, [-100, 100], [-15, 15]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const offsetX = e.clientX - rect.left - rect.width / 2;
      const offsetY = e.clientY - rect.top - rect.height / 2;
      x.set(offsetX);
      y.set(offsetY);
    };

    const handleMouseLeave = () => {
      x.set(0);
      y.set(0);
    };

    return (
      <section
        ref={ref}
        aria-labelledby="feature-spotlight-heading"
        className={cn(
          "w-full max-w-6xl mx-auto p-8 md:p-12 rounded-2xl bg-background border overflow-hidden",
          className,
        )}
        {...props}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col space-y-6 text-center md:text-left items-center md:items-start"
            initial={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center space-x-2 text-sm font-medium text-muted-foreground">
              {preheaderIcon}
              <span>{preheaderText}</span>
            </div>
            <motion.h2
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl lg:text-5xl font-bold tracking-tight text-foreground"
              id="feature-spotlight-heading"
              initial={{ opacity: 0, y: 10 }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              {heading}
            </motion.h2>
            <motion.p
              animate={{ opacity: 1, y: 0 }}
              className="text-lg text-muted-foreground leading-relaxed"
              initial={{ opacity: 0, y: 15 }}
              transition={{ delay: 0.4, duration: 0.6 }}
            >
              {description}
            </motion.p>
            <motion.div
              animate={{ opacity: 1, y: 0 }}
              initial={{ opacity: 0, y: 15 }}
              transition={{ delay: 0.6, duration: 0.6 }}
            >
              <Button
                size="lg"
                {...buttonProps}
              >
                {buttonText}
              </Button>
            </motion.div>
          </motion.div>

          <motion.div
            className="relative w-full min-h-[250px] md:min-h-[320px] flex items-center justify-center"
            onMouseLeave={handleMouseLeave}
            onMouseMove={handleMouseMove}
            style={{ perspective: 1000 }}
          >
            <motion.div
              className="w-full max-w-md relative"
              style={{
                rotateX,
                rotateY,
                x,
                y,
                transformStyle: "preserve-3d",
              }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
            >
              <motion.img
                alt={imageAlt}
                className="w-full object-contain"
                src={imageUrl}
                transition={{ duration: 0.3 }}
                whileHover={{ scale: 1.05 }}
              />
              <div className="absolute inset-0" />
            </motion.div>
          </motion.div>
        </div>
      </section>
    );
  },
);

AnimatedFeatureSpotlight3D.displayName = "AnimatedFeatureSpotlight3D";
