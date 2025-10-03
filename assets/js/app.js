// Elements
const javaVersionEl = document.getElementById('javaVersion');
const classNameEl = document.getElementById('className');
const testClassNameEl = document.getElementById('testClassName');
const projectNotesEl = document.getElementById('projectNotes');
const outputEl = document.getElementById('output');
const statusEl = document.getElementById('status');

// Prompt template without original code
const baseTemplate = ({ javaVersion, className, testClassName, extraNotes }) => `
You are an expert senior Java developer. Refactor the Java class to make it significantly cleaner, more concise, more readable, more robust, and aligned with modern best practices.

### Key Goals and Constraints:
1) Use Java ${javaVersion} features effectively (streams, records, switch expressions, pattern matching, sealed classes, var, try-with-resources) where appropriate.
2) Improve class ${className} by:
   - Removing duplication and dead code.
   - Extracting small helper methods and cohesive components.
   - Using clear names and following SOLID and clean-code principles.
   - Favoring immutability and defensive copying.
3) Add comprehensive JavaDocs:
   - Class-level description and purpose.
   - Each public method: parameters, return, thrown exceptions.
   - Include simple runnable usage examples in <pre> blocks.
   Example:
   /**
    * Calculates the discounted price.
    * @param originalPrice base price before discount
    * @param discountRate percent in [0,100]
    * @return final price after discount
    * @throws IllegalArgumentException if rate out of range
    * <pre>
    * double result = calculator.calculateDiscount(100, 20); // 80.0
    * </pre>
    */
4) Add thoughtful exception handling:
   - Prefer domain-specific exceptions or IllegalArgumentException/IllegalStateException where semantics fit.
   - Wrap and rethrow with context; do not swallow exceptions.
   - Avoid returning null; prefer Optional for absence and clear contracts.
5) Fix all static analysis issues (SonarLint/PMD/Checkstyle):
   - Remove unused imports/fields/variables.
   - Replace magic numbers with named constants.
   - Reduce cyclomatic complexity; split long methods.
   - Use logging framework instead of printStackTrace.
6) Verify behavior with the existing tests in ${testClassName}:
   - Maintain backward compatibility unless explicitly improved for correctness.
   - If necessary, add or adjust tests to cover new branches and exceptions, but do not change intended behavior.

${extraNotes ? `### Additional Context:\n- ${extraNotes}\n` : ""}

### Deliverables:
- Refactored ${className}.java
- Complete JavaDocs with examples
- Improved exception handling strategy
- Static analysis warnings resolved
- Confirmed green tests in ${testClassName}

### Notes:
- Keep public API stable where possible; if changed, document migration notes.
- Use try-with-resources for closeable operations; annotate @Nullable/@NonNull if applicable.
- Prefer constructor injection and final fields for mandatory dependencies.
`.trim();

function setStatus(msg, isError) {
  statusEl.textContent = msg;
  statusEl.className = 'hint ' + (isError ? 'err' : 'ok');
}

function generate() {
  const javaVersion = javaVersionEl.value.trim();
  const className = classNameEl.value.trim();
  const testClassName = testClassNameEl.value.trim();
  const extraNotes = projectNotesEl.value.trim();

  if (!javaVersion || !className || !testClassName) {
    setStatus('Please fill Java version, class name, and test class name.', true);
    return;
  }
  const prompt = baseTemplate({ javaVersion, className, testClassName, extraNotes });
  outputEl.value = prompt;
  setStatus('Prompt generated.', false);
}

function copyToClipboard() {
  if (!outputEl.value) { setStatus('Nothing to copy. Generate first.', true); return; }
  navigator.clipboard.writeText(outputEl.value)
    .then(() => setStatus('Copied to clipboard.', false))
    .catch(() => setStatus('Copy failed. Select and copy manually.', true));
}

function downloadText() {
  if (!outputEl.value) { setStatus('Nothing to download. Generate first.', true); return; }
  const filename = `${(classNameEl.value || 'RefactorPrompt')}.txt`;
  const blob = new Blob([outputEl.value], { type: 'text/plain' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
  setStatus('Downloaded prompt file.', false);
}

// Events (script is deferred, so DOM is ready)
document.getElementById('generateBtn').addEventListener('click', generate);
document.getElementById('copyBtn').addEventListener('click', copyToClipboard);
document.getElementById('downloadBtn').addEventListener('click', downloadText);
