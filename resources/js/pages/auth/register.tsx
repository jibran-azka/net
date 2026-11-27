import { Form, Head, usePage } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TeamInvitationAlert from '@/components/team-invitation-alert';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { login } from '@/routes';
import { store } from '@/routes/register';
import type { TeamInvitationContext } from '@/types';
import { authCopy, type AuthLocale } from '@/lib/auth-copy';
type Props = {
    passwordRules: string;
    teamInvitation?: TeamInvitationContext | null;
};
export default function Register({ passwordRules, teamInvitation }: Props) {
    const { locale } = usePage().props;
    const c = authCopy[locale as AuthLocale];
    return (
        <>
            <Head title={c.createAccount} />
            <Form
                {...store.form()}
                resetOnSuccess={['password', 'password_confirmation']}
                disableWhileProcessing
            >
                {({ processing, errors }) => (
                    <>
                        {teamInvitation && (
                            <TeamInvitationAlert
                                invitation={teamInvitation}
                                action="Register"
                            />
                        )}
                        <div className="grid gap-2">
                            <Label htmlFor="name">{c.fullName}</Label>
                            <Input
                                id="name"
                                name="name"
                                required
                                autoFocus
                                autoComplete="name"
                                placeholder="Your full name"
                            />
                            <InputError message={errors.name} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="email">{c.workEmail}</Label>
                            <Input
                                id="email"
                                type="email"
                                name="email"
                                required
                                autoComplete="email"
                                placeholder="engineer@company.io"
                            />
                            <InputError message={errors.email} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="password">{c.createPassword}</Label>
                            <PasswordInput
                                id="password"
                                name="password"
                                required
                                autoComplete="new-password"
                                placeholder="Create a strong password"
                                passwordrules={passwordRules}
                            />
                            <InputError message={errors.password} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="password_confirmation">
                                {c.confirmPassword}
                            </Label>
                            <PasswordInput
                                id="password_confirmation"
                                name="password_confirmation"
                                required
                                autoComplete="new-password"
                                placeholder="Confirm your password"
                                passwordrules={passwordRules}
                            />
                            <InputError
                                message={errors.password_confirmation}
                            />
                        </div>
                        <Button
                            type="submit"
                            className="mt-2 w-full"
                            data-test="register-user-button"
                        >
                            {processing && <Spinner />}
                            {c.createButton}
                        </Button>
                        <p className="na-switch">
                            {c.haveAccount}{' '}
                            <TextLink
                                href={
                                    teamInvitation
                                        ? login.url({
                                              query: {
                                                  invitation:
                                                      teamInvitation.code,
                                              },
                                          })
                                        : login()
                                }
                            >
                                {c.signIn}
                            </TextLink>
                        </p>
                    </>
                )}
            </Form>
        </>
    );
}
Register.layout = {
    title: 'Deploy your network workspace.',
    description:
        'Map topology, index assets, and monitor live telemetry in minutes.',
};
