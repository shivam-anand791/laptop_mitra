const MockSvg = () => null;

const handler: ProxyHandler<object> = {
  get: (_target, _prop) => MockSvg,
};

export default new Proxy({}, handler);
