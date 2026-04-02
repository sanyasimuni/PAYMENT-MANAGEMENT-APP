const React = require('react');
const ReactDOMServer = require('react-dom/server');
const { useChat } = require('@ai-sdk/react');

function TestComp() {
  const result = useChat();
  console.log('HOOK RETURN:', result);
  return React.createElement('div', null, 'Test');
}

try {
  ReactDOMServer.renderToStaticMarkup(React.createElement(TestComp));
} catch(e) {
  console.error('Error:', e);
}
