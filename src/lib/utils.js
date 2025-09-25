import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}



// Format content with line breaks and bullet points
export const formatContent = (text) => {
  return text.split('\n').map((line, i) => {
    if (line.trim().startsWith('-')) {
      return (
        <li key={i} className="ml-4">
          {line.trim().substring(1).trim()}
        </li>
      );
    }
    return line.trim() ? <p key={i} className="mb-2">{line}</p> : <br key={i} />;
  });
};



// Capitaling a string
export const capitalize = (string) => {

  const lowerCaseString = string.toLocaleLowerCase();
  const capitalizedString = string.charAt(0) + lowerCaseString.slice(1);

  return capitalizedString;
}