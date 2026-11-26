const MockIcon = () => null;

const handler: ProxyHandler<object> = {
  get: (_target, _prop) => MockIcon,
};

export default new Proxy({}, handler);
