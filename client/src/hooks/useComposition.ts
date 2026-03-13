import * as React from "react";

interface UseCompositionOptions<T extends HTMLElement> {
  onKeyDown?: (e: React.KeyboardEvent<T>) => void;
  onCompositionStart?: (e: React.CompositionEvent<T>) => void;
  onCompositionEnd?: (e: React.CompositionEvent<T>) => void;
}

interface UseCompositionReturn<T extends HTMLElement> {
  isComposing: boolean;
  onKeyDown: (e: React.KeyboardEvent<T>) => void;
  onCompositionStart: (e: React.CompositionEvent<T>) => void;
  onCompositionEnd: (e: React.CompositionEvent<T>) => void;
}

/**
 * Hook to handle IME (Input Method Editor) composition events.
 * This is useful for CJK (Chinese, Japanese, Korean) input support.
 */
export function useComposition<T extends HTMLElement>(
  options: UseCompositionOptions<T> = {}
): UseCompositionReturn<T> {
  const [isComposing, setIsComposing] = React.useState(false);
  const compositionEndTimeRef = React.useRef<number>(0);

  const onCompositionStart = React.useCallback(
    (e: React.CompositionEvent<T>) => {
      setIsComposing(true);
      options.onCompositionStart?.(e);
    },
    [options]
  );

  const onCompositionEnd = React.useCallback(
    (e: React.CompositionEvent<T>) => {
      // Record the time when composition ends
      compositionEndTimeRef.current = Date.now();
      // Use setTimeout to handle Safari's event order issue
      setTimeout(() => {
        setIsComposing(false);
      }, 0);
      options.onCompositionEnd?.(e);
    },
    [options]
  );

  const onKeyDown = React.useCallback(
    (e: React.KeyboardEvent<T>) => {
      // Check if we're still in composition or just ended
      // Some browsers fire keydown before compositionEnd
      const justEndedComposing = Date.now() - compositionEndTimeRef.current < 100;

      if (isComposing || justEndedComposing) {
        // During composition, let the IME handle the event
        if (e.key === "Enter") {
          // Don't trigger form submission during IME composition
          return;
        }
      }

      options.onKeyDown?.(e);
    },
    [isComposing, options]
  );

  return {
    isComposing,
    onKeyDown,
    onCompositionStart,
    onCompositionEnd,
  };
}
