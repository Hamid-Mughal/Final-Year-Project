"use client"

import React, { useEffect, useRef, useState } from "react";

const ParallaxSection = ({
  children,
  className = "",
  strength = 100,
}) => {
  const [offsetY, setOffsetY] = useState(0);
  const ref = useRef(null);
  const [elementTop, setElementTop] = useState(0);
  const [elementHeight, setElementHeight] = useState(0);
  const [windowHeight, setWindowHeight] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const updateElementPosition = () => {
      const rect = element.getBoundingClientRect();
      setElementTop(rect.top + window.scrollY);
      setElementHeight(rect.height);
      setWindowHeight(window.innerHeight);
    };

    updateElementPosition();
    window.addEventListener("resize", updateElementPosition);

    return () => {
      window.removeEventListener("resize", updateElementPosition);
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      
      // Only update when the element is close to or in the viewport
      if (
        scrollY + windowHeight >= elementTop &&
        scrollY <= elementTop + elementHeight
      ) {
        // Calculate how far through the element we've scrolled (0 to 1)
        const relativeScrollPosition =
          (scrollY + windowHeight - elementTop) / (windowHeight + elementHeight);
        
        // Scale to our desired strength and center it around 0
        const parallaxOffset = (relativeScrollPosition - 0.5) * strength;
        
        setOffsetY(parallaxOffset);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [elementTop, elementHeight, windowHeight, strength]);

  return (
    <div ref={ref} className={`parallax ${className}`}>
      <div
        className="parallax-layer"
        style={{ transform: `translateY(${offsetY}px)` }}
      >
        {children}
      </div>
    </div>
  );
};

export default ParallaxSection;