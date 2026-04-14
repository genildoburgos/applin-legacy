// exemplo de login com google
import { Button } from '../../components/ui/button';

export default function LoginPage() {
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
    const googleLoginUrl = `${apiBaseUrl}/auth/google`;

    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="space-y-4 text-center">
                <h1 className="text-2xl font-semibold">Login</h1>
                <Button asChild>
                    <a href={googleLoginUrl}>Continuar com Google</a>
                </Button>
            </div>
        </div>
    );
}