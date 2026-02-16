// Patch customElements.define to ignore duplicate registrations.
// WalletConnect's modal SDK registers custom elements (wcm-button, etc.)
// that throw if defined twice, which happens during Next.js HMR.
if (typeof window !== 'undefined' && typeof customElements !== 'undefined') {
  const original = customElements.define.bind(customElements);
  customElements.define = (
    name: string,
    ctor: CustomElementConstructor,
    options?: ElementDefinitionOptions
  ) => {
    if (!customElements.get(name)) {
      original(name, ctor, options);
    }
  };
}
