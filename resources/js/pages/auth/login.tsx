import { Form, Head, usePage } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TeamInvitationAlert from '@/components/team-invitation-alert';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';
import type { TeamInvitationContext } from '@/types';
import { authCopy, type AuthLocale } from '@/lib/auth-copy';
type Props = {
    status?: string;
    canResetPassword: boolean;
    teamInvitation?: TeamInvitationContext | null;
};
export default function Login({
    status,
    canResetPassword,
    teamInvitation,
}: Props) {
    const { locale } = usePage().props;
    const c = authCopy[locale as AuthLocale];
    return (
        <>
            <Head title={c.signIn} />
            {teamInvitation && (
                <TeamInvitationAlert
                    invitation={teamInvitation}
                    action="Log in"
                />
            )}
            {status && <div className="na-status">{status}</div>}
            <Form {...store.form()} resetOnSuccess={['password']}>
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-2">
                            <Label htmlFor="email">{c.workEmail}</Label>
                            <Input
                                id="email"
                                type="email"
                                name="email"
                                required
                                autoFocus
                                autoComplete="email"
                                placeholder="engineer@company.io"
                            />
                            <InputError message={errors.email} />
                        </div>
                        <div className="grid gap-2">
                            <div className="flex items-center">
                                <Label htmlFor="password">{c.password}</Label>
                                {canResetPassword && (
                                    <TextLink
                                        href={request()}
                                        className="ml-auto text-xs"
                                    >
                                        {c.forgot}
                                    </TextLink>
                                )}
                            </div>
                            <PasswordInput
                                id="password"
                                name="password"
                                required
                                autoComplete="current-password"
                                placeholder="••••••••••••"
                            />
                            <InputError message={errors.password} />
                        </div>
                        <div className="flex items-center space-x-2">
                            <Checkbox id="remember" name="remember" />
                            <Label
                                htmlFor="remember"
                                className="text-xs! font-normal!"
                            >
                                {c.remember}
                            </Label>
                        </div>
                        <Button
                            type="submit"
                            className="mt-2 w-full"
                            disabled={processing}
                            data-test="login-button"
                        >
                            {processing && <Spinner />}
                            {c.loginButton}
                        </Button>
                        <p className="na-switch">
                            {c.noAccount}{' '}
                            <TextLink
                                href={register({
                                    query: { invitation: teamInvitation?.code },
                                })}
                            >
                                {c.createOne}
                            </TextLink>
                        </p>
                    </>
                )}
            </Form>
        </>
    );
}
Login.layout = {
    title: 'Welcome back to your network.',
    description:
        'Sign in to access live topology maps, device telemetry, and incident alerts.',
};
