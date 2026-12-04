// Telefonda büyük yazı ayarı açıkken ekranlar taşmasın diye uygulamadaki tüm <Text>/<TextInput>
// öğelerine üst sınır ekler (erişilebilirlik büyütmesi bu orana kadar çalışır). node_modules etkilenmez.
const MAX = 1.15;

module.exports = ({ types: t }) => ({
  name: 'limit-font-scale',
  visitor: {
    JSXOpeningElement(path, state) {
      if ((state.filename || '').includes('node_modules')) return;
      const { name, attributes } = path.node;
      if (!t.isJSXIdentifier(name) || (name.name !== 'Text' && name.name !== 'TextInput')) return;
      if (attributes.some((a) => t.isJSXAttribute(a) && a.name.name === 'maxFontSizeMultiplier')) return;
      attributes.unshift(
        t.jsxAttribute(t.jsxIdentifier('maxFontSizeMultiplier'), t.jsxExpressionContainer(t.numericLiteral(MAX))),
      );
    },
  },
});
