import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trophy, Target, CheckCircle, XCircle, Clock, Plus, Send } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { sanitizeInput } from '@/lib/sanitize';
import { handleError, createValidationError } from '@/lib/errorHandler';

import { Database } from '@/integrations/supabase/types';

type CommitteeType = Database['public']['Enums']['committee_type'];

interface Mission {
    id: string;
    title: string;
    description: string;
    points_reward: number;
    committee_tag: CommitteeType | null;
    status: 'open' | 'closed';
    created_by: string;
    created_at: string;
}

interface Submission {
    id: string;
    mission_id: string;
    user_id: string;
    proof_text: string;
    status: 'pending' | 'approved' | 'rejected';
    admin_feedback: string | null;
    reviewed_by: string | null;
    reviewed_at: string | null;
    created_at: string;
    missions: Mission;
    profiles?: {
        full_name: string;
    };
}

const committeeOptions: CommitteeType[] = ['Sponsoring', 'Communication', 'Event', 'Technique', 'Media', 'Bureau'];

export default function Missions() {
    const { toast } = useToast();
    const { user, profile, hasElevatedRole } = useAuth();

    const [missions, setMissions] = useState<Mission[]>([]);
    const [mySubmissions, setMySubmissions] = useState<Submission[]>([]);
    const [allSubmissions, setAllSubmissions] = useState<Submission[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Create mission dialog
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [newMission, setNewMission] = useState({
        title: '',
        description: '',
        points_reward: 10,
        committee_tag: '' as CommitteeType | '',
    });
    const [isCreating, setIsCreating] = useState(false);

    // Submit proof dialog
    const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
    const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
    const [proofText, setProofText] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Review dialog
    const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
    const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
    const [reviewFeedback, setReviewFeedback] = useState('');
    const [isReviewing, setIsReviewing] = useState(false);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            // Fetch open missions (filtered by user's committee or all if no committee tag)
            let missionsQuery = supabase
                .from('missions')
                .select('*')
                .eq('status', 'open')
                .order('created_at', { ascending: false });

            const { data: missionsData, error: missionsError } = await missionsQuery;
            if (missionsError) throw missionsError;

            // Filter missions: show if no committee_tag OR matches user's committee
            const filteredMissions = (missionsData || []).filter(m =>
                !m.committee_tag || m.committee_tag === profile?.committee || hasElevatedRole
            ) as unknown as Mission[];
            setMissions(filteredMissions);

            // Fetch user's submissions
            const { data: mySubsData, error: mySubsError } = await supabase
                .from('mission_submissions')
                .select(`
          *,
          missions(*)
        `)
                .eq('user_id', user!.id)
                .order('created_at', { ascending: false });

            if (mySubsError) throw mySubsError;
            setMySubmissions(mySubsData as unknown as Submission[]);

            // If admin, fetch all submissions for review
            if (hasElevatedRole) {
                const { data: allSubsData, error: allSubsError } = await supabase
                    .from('mission_submissions')
                    .select(`
            *,
            missions(*),
            profiles!mission_submissions_user_id_fkey(full_name)
          `)
                    .order('created_at', { ascending: false });

                if (allSubsError) throw allSubsError;
                setAllSubmissions(allSubsData as unknown as Submission[]);
            }
        } catch (error) {
            console.error('Error fetching missions:', error);
            toast({
                title: 'Erreur',
                description: 'Impossible de charger les missions',
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    }, [user, profile?.committee, hasElevatedRole, toast]);

    useEffect(() => {
        if (user) {
            fetchData();
        }
    }, [user, fetchData]);

    const handleCreateMission = async () => {
        const title = sanitizeInput(newMission.title, 200);
        const description = sanitizeInput(newMission.description, 2000);

        if (!title || !description) {
            handleError(createValidationError('Tous les champs sont requis'));
            return;
        }

        setIsCreating(true);
        try {
            const { error } = await supabase.from('missions').insert({
                title,
                description,
                points_reward: newMission.points_reward,
                committee_tag: newMission.committee_tag || null,
                created_by: user!.id,
            });

            if (error) throw error;

            toast({
                title: 'Mission créée!',
                description: 'La mission a été créée avec succès',
            });

            setCreateDialogOpen(false);
            setNewMission({ title: '', description: '', points_reward: 10, committee_tag: '' });
            fetchData();
        } catch (error) {
            handleError(error, { operation: 'create_mission' });
        } finally {
            setIsCreating(false);
        }
    };

    const handleSubmitProof = async () => {
        const proof = sanitizeInput(proofText, 2000);
        if (!proof || !selectedMission) {
            handleError(createValidationError('Veuillez fournir une preuve de complétion'));
            return;
        }

        setIsSubmitting(true);
        try {
            const { error } = await supabase.from('mission_submissions').insert({
                mission_id: selectedMission.id,
                user_id: user!.id,
                proof_text: proof,
            });

            if (error) throw error;

            toast({
                title: 'Soumis!',
                description: 'Votre preuve a été soumise pour examen',
            });

            setSubmitDialogOpen(false);
            setProofText('');
            setSelectedMission(null);
            fetchData();
        } catch (error: any) {
            handleError(error, { operation: 'submit_proof' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleReviewSubmission = async (approve: boolean) => {
        if (!selectedSubmission) return;

        setIsReviewing(true);
        try {
            const { error } = await supabase
                .from('mission_submissions')
                .update({
                    status: approve ? 'approved' : 'rejected',
                    admin_feedback: reviewFeedback || null,
                    reviewed_by: user!.id,
                })
                .eq('id', selectedSubmission.id);

            if (error) throw error;

            toast({
                title: approve ? 'Approuvé!' : 'Rejeté',
                description: approve
                    ? 'Les points ont été attribués automatiquement'
                    : 'La soumission a été rejetée',
            });

            setReviewDialogOpen(false);
            setReviewFeedback('');
            setSelectedSubmission(null);
            fetchData();
        } catch (error) {
            console.error('Error reviewing submission:', error);
            toast({
                title: 'Erreur',
                description: 'Impossible de réviser la soumission',
                variant: 'destructive',
            });
        } finally {
            setIsReviewing(false);
        }
    };

    const getSubmissionForMission = (missionId: string) => {
        return mySubmissions.find(s => s.mission_id === missionId);
    };

    const getStatusBadge = (status: string) => {
        const styles = {
            pending: { variant: 'secondary' as const, icon: Clock, text: 'En attente', className: 'bg-amber-500/20 text-amber-600 border-amber-500/30' },
            approved: { variant: 'default' as const, icon: CheckCircle, text: 'Approuvé', className: 'bg-green-500/20 text-green-600 border-green-500/30' },
            rejected: { variant: 'destructive' as const, icon: XCircle, text: 'Rejeté', className: 'bg-red-500/20 text-red-600 border-red-500/30' },
        };

        const style = styles[status as keyof typeof styles];
        const Icon = style.icon;

        return (
            <Badge variant="outline" className={style.className}>
                <Icon className="h-3 w-3 me-1" />
                {style.text}
            </Badge>
        );
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                <h1 className="text-2xl font-bold">Missions</h1>
                <div className="grid md:grid-cols-2 gap-4">
                    <Skeleton className="h-48" />
                    <Skeleton className="h-48" />
                    <Skeleton className="h-48" />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <Trophy className="h-6 w-6 text-primary" />
                        Missions
                    </h1>
                    <p className="text-muted-foreground">
                        Complétez des missions et gagnez des points
                    </p>
                </div>
                {hasElevatedRole && (
                    <Button onClick={() => setCreateDialogOpen(true)}>
                        <Plus className="h-4 w-4 me-2" />
                        Créer une mission
                    </Button>
                )}
            </div>

            <Tabs defaultValue="available" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="available">Missions disponibles</TabsTrigger>
                    <TabsTrigger value="my-submissions">Mes soumissions</TabsTrigger>
                    {hasElevatedRole && (
                        <TabsTrigger value="review">Réviser ({allSubmissions.filter(s => s.status === 'pending').length})</TabsTrigger>
                    )}
                </TabsList>

                {/* Available Missions */}
                <TabsContent value="available" className="space-y-4">
                    {missions.length === 0 ? (
                        <Card className="py-12">
                            <CardContent className="text-center space-y-4">
                                <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                                    <Target className="h-8 w-8 text-muted-foreground" />
                                </div>
                                <div className="space-y-2">
                                    <p className="font-medium">Aucune mission disponible</p>
                                    <p className="text-sm text-muted-foreground">
                                        Revenez plus tard pour de nouvelles missions!
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid md:grid-cols-2 gap-4">
                            {missions.map((mission) => {
                                const submission = getSubmissionForMission(mission.id);
                                return (
                                    <Card key={mission.id}>
                                        <CardHeader>
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex-1">
                                                    <CardTitle className="text-lg">{mission.title}</CardTitle>
                                                    <CardDescription className="mt-1">
                                                        {mission.description}
                                                    </CardDescription>
                                                </div>
                                                <Badge variant="outline" className="shrink-0 font-bold text-primary">
                                                    {mission.points_reward} pts
                                                </Badge>
                                            </div>
                                            {mission.committee_tag && (
                                                <Badge variant="secondary" className="w-fit mt-2">
                                                    {mission.committee_tag}
                                                </Badge>
                                            )}
                                        </CardHeader>
                                        <CardContent>
                                            {submission ? (
                                                <div className="space-y-2">
                                                    {getStatusBadge(submission.status)}
                                                    {submission.status === 'rejected' && submission.admin_feedback && (
                                                        <p className="text-sm text-muted-foreground">
                                                            Feedback: {submission.admin_feedback}
                                                        </p>
                                                    )}
                                                </div>
                                            ) : (
                                                <Button
                                                    className="w-full"
                                                    onClick={() => {
                                                        setSelectedMission(mission);
                                                        setSubmitDialogOpen(true);
                                                    }}
                                                >
                                                    <Send className="h-4 w-4 me-2" />
                                                    Soumettre une preuve
                                                </Button>
                                            )}
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </div>
                    )}
                </TabsContent>

                {/* My Submissions */}
                <TabsContent value="my-submissions" className="space-y-4">
                    {mySubmissions.length === 0 ? (
                        <Card className="py-12">
                            <CardContent className="text-center">
                                <p className="text-muted-foreground">Aucune soumission pour le moment</p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-3">
                            {mySubmissions.map((submission) => (
                                <Card key={submission.id}>
                                    <CardHeader>
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex-1">
                                                <CardTitle className="text-base">
                                                    {submission.missions.title}
                                                </CardTitle>
                                                <CardDescription className="mt-1">
                                                    Soumis le {new Date(submission.created_at).toLocaleDateString('fr-FR')}
                                                </CardDescription>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Badge variant="outline" className="font-bold">
                                                    {submission.missions.points_reward} pts
                                                </Badge>
                                                {getStatusBadge(submission.status)}
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-2">
                                        <div>
                                            <Label className="text-xs text-muted-foreground">Votre preuve:</Label>
                                            <p className="text-sm mt-1">{submission.proof_text}</p>
                                        </div>
                                        {submission.admin_feedback && (
                                            <div>
                                                <Label className="text-xs text-muted-foreground">Feedback admin:</Label>
                                                <p className="text-sm mt-1">{submission.admin_feedback}</p>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </TabsContent>

                {/* Review Submissions (Admin only) */}
                {hasElevatedRole && (
                    <TabsContent value="review" className="space-y-4">
                        {allSubmissions.filter(s => s.status === 'pending').length === 0 ? (
                            <Card className="py-12">
                                <CardContent className="text-center">
                                    <p className="text-muted-foreground">Aucune soumission en attente</p>
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="space-y-3">
                                {allSubmissions
                                    .filter(s => s.status === 'pending')
                                    .map((submission) => (
                                        <Card key={submission.id}>
                                            <CardHeader>
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="flex-1">
                                                        <CardTitle className="text-base">
                                                            {submission.missions.title}
                                                        </CardTitle>
                                                        <CardDescription>
                                                            Par {submission.profiles?.full_name || 'Utilisateur'} •{' '}
                                                            {new Date(submission.created_at).toLocaleDateString('fr-FR')}
                                                        </CardDescription>
                                                    </div>
                                                    <Badge variant="outline" className="font-bold text-primary">
                                                        {submission.missions.points_reward} pts
                                                    </Badge>
                                                </div>
                                            </CardHeader>
                                            <CardContent className="space-y-3">
                                                <div>
                                                    <Label className="text-xs text-muted-foreground">Preuve soumise:</Label>
                                                    <p className="text-sm mt-1">{submission.proof_text}</p>
                                                </div>
                                                <div className="flex gap-2">
                                                    <Button
                                                        onClick={() => {
                                                            setSelectedSubmission(submission);
                                                            setReviewDialogOpen(true);
                                                        }}
                                                        size="sm"
                                                        className="flex-1"
                                                    >
                                                        <CheckCircle className="h-4 w-4 me-1" />
                                                        Approuver
                                                    </Button>
                                                    <Button
                                                        onClick={() => {
                                                            setSelectedSubmission(submission);
                                                            setReviewDialogOpen(true);
                                                        }}
                                                        variant="destructive"
                                                        size="sm"
                                                        className="flex-1"
                                                    >
                                                        <XCircle className="h-4 w-4 me-1" />
                                                        Rejeter
                                                    </Button>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                            </div>
                        )}
                    </TabsContent>
                )}
            </Tabs>

            {/* Create Mission Dialog */}
            <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Créer une nouvelle mission</DialogTitle>
                        <DialogDescription>
                            Définissez une mission que les membres peuvent accomplir pour gagner des points
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">Titre</Label>
                            <Input
                                id="title"
                                value={newMission.title}
                                onChange={(e) => setNewMission({ ...newMission, title: e.target.value })}
                                placeholder="Ex: Créer une affiche pour l'événement"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                value={newMission.description}
                                onChange={(e) => setNewMission({ ...newMission, description: e.target.value })}
                                placeholder="Décrivez la mission en détail..."
                                rows={3}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="points">Points de récompense</Label>
                            <Input
                                id="points"
                                type="number"
                                min="1"
                                value={newMission.points_reward}
                                onChange={(e) => setNewMission({ ...newMission, points_reward: parseInt(e.target.value) || 10 })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="committee">Comité (optionnel)</Label>
                            <Select value={newMission.committee_tag} onValueChange={(v) => setNewMission({ ...newMission, committee_tag: v as CommitteeType })}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Tous les comités" />
                                </SelectTrigger>
                                <SelectContent>
                                    {committeeOptions.map((c) => (
                                        <SelectItem key={c} value={c}>{c}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <p className="text-xs text-muted-foreground">
                                Laissez vide pour rendre la mission disponible à tous les comités
                            </p>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                            Annuler
                        </Button>
                        <Button onClick={handleCreateMission} disabled={isCreating}>
                            {isCreating ? 'Création...' : 'Créer'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Submit Proof Dialog */}
            <Dialog open={submitDialogOpen} onOpenChange={setSubmitDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Soumettre une preuve</DialogTitle>
                        <DialogDescription>
                            Mission: {selectedMission?.title} ({selectedMission?.points_reward} points)
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="proof">Preuve de complétion</Label>
                            <Textarea
                                id="proof"
                                value={proofText}
                                onChange={(e) => setProofText(e.target.value)}
                                placeholder="Décrivez ce que vous avez fait ou fournissez un lien..."
                                rows={4}
                            />
                            <p className="text-xs text-muted-foreground">
                                Incluez des liens, captures d'écran, ou descriptions détaillées
                            </p>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setSubmitDialogOpen(false)}>
                            Annuler
                        </Button>
                        <Button onClick={handleSubmitProof} disabled={!proofText.trim() || isSubmitting}>
                            {isSubmitting ? 'Soumission...' : 'Soumettre'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Review Submission Dialog */}
            <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Réviser la soumission</DialogTitle>
                        <DialogDescription>
                            Mission: {selectedSubmission?.missions.title} ({selectedSubmission?.missions.points_reward} pts)
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label className="text-sm font-medium">Soumis par:</Label>
                            <p className="text-sm">{selectedSubmission?.profiles?.full_name || 'Utilisateur'}</p>
                        </div>
                        <div>
                            <Label className="text-sm font-medium">Preuve:</Label>
                            <p className="text-sm mt-1">{selectedSubmission?.proof_text}</p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="feedback">Feedback (optionnel)</Label>
                            <Textarea
                                id="feedback"
                                value={reviewFeedback}
                                onChange={(e) => setReviewFeedback(e.target.value)}
                                placeholder="Ajoutez un commentaire..."
                                rows={3}
                            />
                        </div>
                    </div>
                    <DialogFooter className="flex-col sm:flex-row gap-2">
                        <Button variant="outline" onClick={() => setReviewDialogOpen(false)} className="w-full sm:w-auto">
                            Annuler
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => handleReviewSubmission(false)}
                            disabled={isReviewing}
                            className="w-full sm:w-auto"
                        >
                            <XCircle className="h-4 w-4 me-1" />
                            Rejeter
                        </Button>
                        <Button
                            onClick={() => handleReviewSubmission(true)}
                            disabled={isReviewing}
                            className="w-full sm:w-auto"
                        >
                            <CheckCircle className="h-4 w-4 me-1" />
                            Approuver & Attribuer points
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
