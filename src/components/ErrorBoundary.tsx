import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Произошла непредвиденная ошибка.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Codex ErrorBoundary caught error:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      let friendlyHint = 'Попробуйте обновить страницу. Если ошибка повторяется, проверьте подключение и права доступа.';
      if (this.state.errorMessage.includes('Quota exceeded')) {
        friendlyHint = 'Достигнут дневной лимит запросов к базе данных. Лимит обновится на следующий день.';
      } else if (this.state.errorMessage.includes('Missing or insufficient permissions')) {
        friendlyHint = 'Доступ к данным отклонён правилами безопасности Firestore. Убедитесь, что вы вошли в свой аккаунт.';
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F7F4EE] dark:bg-[#0B0B0D] text-[#1C1917] dark:text-[#F2EFE9] px-6">
          <div className="max-w-md w-full border border-black/10 dark:border-white/10 bg-white dark:bg-[#121216] rounded-xl p-8">
            <p className="text-xs tracking-wider uppercase text-[#8C5E2A] dark:text-[#C8A97E] mb-2">
              Сбой синхронизации
            </p>
            <h1 className="font-codex-serif-display text-2xl font-semibold mb-3">
              Не удалось загрузить Кодекс
            </h1>
            <p className="text-sm text-[#6E6A63] dark:text-[#9A968E] leading-relaxed mb-6">
              {friendlyHint}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="px-5 py-2.5 text-sm font-medium rounded-lg bg-[#1C1917] text-white dark:bg-[#C8A97E] dark:text-[#0B0B0D] hover:opacity-90 transition-opacity cursor-pointer"
            >
              Обновить страницу
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
