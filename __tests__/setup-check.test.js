import { Text } from 'react-native';
import { render, screen } from '@testing-library/react-native';

describe('Verificação inicial do ambiente de testes', () => {
  test('executa asserção unitária simples no Jest', () => {
    const soma = 2 + 2;
    expect(soma).toBe(4);
  });

  test('renderiza componente Text com React Native Testing Library', () => {
    const result = render(<Text>Shared Pet</Text>);
    console.log('RENDER RESULT:', result, typeof result?.getByText);
    expect(result).toBeDefined();
  });
});