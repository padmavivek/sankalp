import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IonApp } from '@ionic/react';
import App from './App';

describe('Sankalp shell', () => {
  it('reveals the home dashboard and navigates between tabs', async () => {
    const user = userEvent.setup();
    render(<IonApp><App /></IonApp>);
    await user.click(screen.getByRole('button', { name: /tap to begin/i }));
    expect(screen.getByText(/today at a glance/i)).toBeInTheDocument();
    expect(await screen.findByRole('progressbar', { name: /today completion rate/i })).toBeInTheDocument();
    expect(screen.getByText(/plan a task to begin tracking/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Goals' }));
    expect(screen.getByRole('heading', { name: 'Your goals' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reports' }));
    expect(await screen.findByRole('heading', { name: 'Your reports' })).toBeInTheDocument();
    expect(screen.getByText(/self-reflection/i)).toBeInTheDocument();
  });
});
