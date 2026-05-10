import { PASSWORD_LEN_MIN } from "@/constants/user";
import type { FormRules, FormRulesOptions, PasswordRules } from "../types/form";

type RuleChecker<T = string> = (value: T, options?: FormRulesOptions) => boolean;

/**
 * Matches URL patterns including:
 * - Full URLs with http/https scheme
 * - www-prefixed domains
 * - Bare domains with optional paths
 * @example matches: "http://example.com", "https://site.com/page", "www.example.org", "example.net/path"
 */
const URL_PATTERN_REGEX = /(?:https?:\/\/|www\.|\b(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s]*)?)/iu;

/**
 * Matches HTML tags and script content
 * @example matches: "<script>", "<img>", "<div>", "</p>", "<iframe>"
 */
const HTML_TAG_PATTERN_REGEX = /<[^>]*>/u;

/**
 * Matches JavaScript code patterns and potentially dangerous script attributes
 * @example matches: "javascript:", "onclick=", "eval(", "document.", "<script", "<iframe"
 */
const SCRIPT_PATTERN_REGEX =
  /(?:javascript\s*:|on\w+\s*=|<\s*script\b|<\s*iframe\b|\beval\s*\(|\bdocument\.)/iu;

/**
 * Matches suspicious patterns commonly used in attacks:
 * - Template literals: ${...}
 * - SQL comments: --
 * - SQL keywords: DROP, SELECT, INSERT, DELETE, UPDATE, UNION
 * - Logical operators in quotes: ' or, " and
 * @example matches: "${x}", "--", "DROP table", "' or 1=1", '" and"'
 */
const SUSPICIOUS_SPECIAL_PATTERN_REGEX =
  /(?:\$\{[^}]*\}|--|\b(?:drop|select|insert|delete|update|union)\b|(?:'|")\s*(?:or|and)\b)/iu;

/**
 * Default list of disallowed special characters for name validation
 * Can be overridden via FormRulesOptions.disallowedCharacters
 */
const DEFAULT_DISALLOWED_SPECIAL_CHARACTERS = ["<", ">", "[", "]", "{", "}", "$", "\\", "|", '"'];

/**
 * Escapes regex special characters in a string for safe inclusion in regex patterns
 * @param value - String to escape
 * @returns Escaped string safe for regex construction
 * @example escapeRegexToken("$") returns "\\$"
 */
const escapeRegexToken = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Builds a regex pattern to match any of the provided disallowed characters
 * @param characters - Array of characters to disallow. Uses defaults if empty/undefined.
 * @returns RegExp that matches any disallowed character
 * @example buildDisallowedSpecialCharactersRegex(['<', '>']) returns /(?:<|>)/u
 */
const buildDisallowedSpecialCharactersRegex = (characters?: string[]): RegExp => {
  const sourceCharacters =
    characters && characters.length > 0 ? characters : DEFAULT_DISALLOWED_SPECIAL_CHARACTERS;
  const sanitizedCharacters = sourceCharacters.map((character) => character.trim()).filter(Boolean);

  if (sanitizedCharacters.length === 0) {
    return /$^/u;
  }

  return new RegExp(`(?:${sanitizedCharacters.map(escapeRegexToken).join("|")})`, "u");
};

/**
 * Normalizes input value by:
 * - Unicode NFC normalization (combines accents/characters)
 * - Collapsing multiple spaces to single space
 * - Trimming leading/trailing whitespace
 * @param value - Raw input string
 * @returns Normalized string for validation
 * @example normalizeInputValue("  José   García  ") returns "José García"
 */
const normalizeInputValue = (value: string): string =>
  value.normalize("NFC").replace(/\s+/g, " ").trim();

/**
 * Matches valid email addresses
 * @example matches: "user@example.com", "first.last+tag@sub.domain.org"
 */
const EMAIL_PATTERN_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;

// the order of the rules is sorted by the severity of the error
// the first error will be returned
const ruleCheckers: Record<FormRules, RuleChecker> = {
  required: (value) => !value?.trim(),
  minLength: (value, options) =>
    typeof options?.minLength === "number" && value.length < options.minLength,
  maxLength: (value, options) =>
    typeof options?.maxLength === "number" && value.length > options.maxLength,
  containsUrl: (value) => URL_PATTERN_REGEX.test(normalizeInputValue(value)),
  containsHtmlOrScript: (value) => {
    const normalizedValue = normalizeInputValue(value);
    return (
      HTML_TAG_PATTERN_REGEX.test(normalizedValue) || SCRIPT_PATTERN_REGEX.test(normalizedValue)
    );
  },
  containsSuspiciousPattern: (value) =>
    SUSPICIOUS_SPECIAL_PATTERN_REGEX.test(normalizeInputValue(value)),
  containsDisallowedCharacters: (value, options) => {
    const normalizedValue = normalizeInputValue(value);
    const disallowedCharactersRegex = buildDisallowedSpecialCharactersRegex(
      options?.disallowedCharacters,
    );

    if (!normalizedValue) {
      return false;
    }

    return disallowedCharactersRegex.test(normalizedValue);
  },
  invalidEmail: (value) => !!value.trim() && !EMAIL_PATTERN_REGEX.test(normalizeInputValue(value)),
};

/**
 * Validates a form value against specified rules and returns the first failing rule
 * @param value - Input value to validate
 * @param rules - Array of validation rules to check
 * @param options - Optional configuration for rules (minLength, maxLength, disallowedCharacters)
 * @returns First failing rule key, or undefined if all rules pass
 * @example validator("test", ['required', 'minLength'], { minLength: 3 }) returns undefined
 * @example validator("", ['required']) returns 'required'
 */
export const validator = (
  value: string,
  rules: FormRules[],
  options?: FormRulesOptions,
): FormRules | undefined => rules.find((rule) => ruleCheckers[rule]?.(value, options));

/**
 * Validates password strength against security requirements
 * @param value - Password string to validate
 * @param options - Optional configuration (currently unused for passwords)
 * @returns First failing password rule, or undefined if password meets all requirements
 * @example passwordValidator("weak") returns 'containNumber'
 * @example passwordValidator("Strong123!") returns undefined
 */
export const passwordValidator = (
  value: string,
  options?: FormRulesOptions,
): PasswordRules | undefined => {
  const rules = Object.keys(passwordRuleCheckers) as PasswordRules[];
  return rules.find((rule) => passwordRuleCheckers[rule]?.(value, options));
};

const passwordRuleCheckers: Record<PasswordRules, RuleChecker> = {
  required: (value) => !value?.trim(),
  minLength: (value) => value.length < PASSWORD_LEN_MIN,
  containLetter: (value) => !/[a-zA-Z]/.test(value),
  containLowercase: (value) => !/[a-z]/.test(value),
  containUppercase: (value) => !/[A-Z]/.test(value),
  containNumber: (value) => !/\d/.test(value),
  containSpecialCharacter: (value) => !/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~`]/.test(value),
};
