chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return;

  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      const TONE_MARKS =
        /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙǕǗǙǛÜ]/;
      const PINYIN_NUMBERS = /\b[a-züv]+[1-5]\b/i;

      function shouldRemove(inner) {
        if (TONE_MARKS.test(inner)) return true;
        if (PINYIN_NUMBERS.test(inner)) return true;
        return false;
      }

      function strip(text) {
        return text.replace(/\(([^)]*)\)/g, (m, inner) =>
          shouldRemove(inner) ? "" : m
        );
      }

      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        {
          acceptNode(node) {
            const p = node.parentElement;
            if (!p) return NodeFilter.FILTER_REJECT;
            const tag = p.tagName?.toLowerCase();
            if (tag === "script" || tag === "style" || tag === "noscript")
              return NodeFilter.FILTER_REJECT;
            if (!node.nodeValue || !node.nodeValue.includes("("))
              return NodeFilter.FILTER_REJECT;
            return NodeFilter.FILTER_ACCEPT;
          }
        }
      );

      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);

      for (const n of nodes) {
        const before = n.nodeValue;
        const after = strip(before);
        if (after !== before) n.nodeValue = after;
      }
    }
  });
});
