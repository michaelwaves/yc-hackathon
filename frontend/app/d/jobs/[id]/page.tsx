import { getJobById } from "@/lib/actions/jobs";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Calendar, Clock, Cpu, Wrench, Target, Database, Server } from "lucide-react";
import Link from "next/link";
import LogViewerButton from "./LogViewerButton";

interface Props {
    params: Promise<{
        id: string;
    }>;
}

const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
        case 'completed':
            return 'bg-green-100 text-green-800 border-green-200';
        case 'running':
            return 'bg-blue-100 text-blue-800 border-blue-200';
        case 'failed':
            return 'bg-red-100 text-red-800 border-red-200';
        case 'scheduled':
            return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        default:
            return 'bg-gray-100 text-gray-800 border-gray-200';
    }
};

export default async function JobDetailPage({ params }: Props) {
    const { id } = await params;
    const job = await getJobById(parseInt(id));

    if (!job) {
        notFound();
    }

    const createdAt = new Date(Number(job.created_at));
    const completedAt = job.completed_at ? new Date(Number(job.completed_at)) : null;
    const duration = completedAt
        ? Math.round((completedAt.getTime() - createdAt.getTime()) / 60000)
        : null;

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-start mb-8">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <h1 className="text-3xl font-bold text-gray-900">
                            Job #{Number(job.id)}
                        </h1>
                        <Badge className={getStatusColor(job.status)}>
                            {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                        </Badge>
                    </div>
                </div>

                <div className="flex gap-2">
                    {job.log_path && <LogViewerButton logPath={job.log_path} />}
                    <Link href="/d/jobs">
                        <Button variant="outline">
                            Back to Jobs
                        </Button>
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Agent Information */}
                <Card>
                    <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            <Cpu className="w-4 h-4 inline mr-2" />
                            Agent
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            <div className="text-2xl font-bold">
                                {job.agent.name || "Unknown Agent"}
                            </div>
                            {job.agent.model && (
                                <p className="text-xs text-muted-foreground">
                                    Model: {job.agent.model.split('/')[1] || job.agent.model}
                                </p>
                            )}
                            {job.agent.description && (
                                <p className="text-sm text-muted-foreground">
                                    {job.agent.description}
                                </p>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Timing Information */}
                <Card>
                    <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            <Calendar className="w-4 h-4 inline mr-2" />
                            Timing
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            <div>
                                <p className="text-xs text-muted-foreground">Created</p>
                                <p className="text-sm font-medium">
                                    {createdAt.toLocaleDateString()} at {createdAt.toLocaleTimeString()}
                                </p>
                            </div>
                            {completedAt && (
                                <div>
                                    <p className="text-xs text-muted-foreground">Completed</p>
                                    <p className="text-sm font-medium">
                                        {completedAt.toLocaleDateString()} at {completedAt.toLocaleTimeString()}
                                    </p>
                                </div>
                            )}
                            {duration !== null && (
                                <div>
                                    <p className="text-xs text-muted-foreground">Duration</p>
                                    <p className="text-sm font-medium">{duration} minutes</p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Dataset Information */}
                <Card>
                    <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            <Database className="w-4 h-4 inline mr-2" />
                            Dataset
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            <div className="text-2xl font-bold">
                                {job.dataset.name || "Unknown Dataset"}
                            </div>
                            {job.dataset.hf_id && (
                                <div className="flex items-center gap-2">
                                    <Badge variant="secondary">Hugging Face</Badge>
                                    <span className="text-sm text-muted-foreground">{job.dataset.hf_id}</span>
                                </div>
                            )}
                            {job.dataset.description && (
                                <p className="text-sm text-muted-foreground">
                                    {job.dataset.description}
                                </p>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Environment Information */}
                <Card>
                    <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            <Server className="w-4 h-4 inline mr-2" />
                            Environment
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            <div className="text-2xl font-bold">
                                {job.environment.name || "Unknown Environment"}
                            </div>
                            {job.environment.docker_id && (
                                <div className="text-xs font-mono bg-gray-100 p-2 rounded">
                                    {job.environment.docker_id}
                                </div>
                            )}
                            {job.environment.description && (
                                <p className="text-sm text-muted-foreground">
                                    {job.environment.description}
                                </p>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Tools */}
                <Card>
                    <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            <Wrench className="w-4 h-4 inline mr-2" />
                            Tools
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-1">
                            {job.agent.tools_list && job.agent.tools_list.length > 0 ? (
                                job.agent.tools_list.map((tool: any) => (
                                    <Badge key={tool} variant="outline">
                                        {tool}
                                    </Badge>
                                ))
                            ) : (
                                <span className="text-sm text-muted-foreground">No tools</span>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Scorers */}
                <Card>
                    <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            <Target className="w-4 h-4 inline mr-2" />
                            Scorers
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-1">
                            {job.environment.scorers_list && job.environment.scorers_list.length > 0 ? (
                                job.environment.scorers_list.map((scorer: any) => (
                                    <Badge key={scorer} variant="secondary">
                                        {scorer}
                                    </Badge>
                                ))
                            ) : (
                                <span className="text-sm text-muted-foreground">No scorers</span>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* System Prompt */}
            {job.agent.prompt && (
                <Card className="mt-6">
                    <CardHeader>
                        <CardTitle>System Prompt</CardTitle>
                        <CardDescription>
                            The system prompt from the agent used for this evaluation job
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <pre className="bg-gray-50 p-4 rounded-md text-sm whitespace-pre-wrap font-mono">
                            {job.agent.prompt}
                        </pre>
                    </CardContent>
                </Card>
            )}

            {/* Logs Section */}
            {job.log_path && (
                <Card className="mt-6">
                    <CardHeader>
                        <CardTitle>Evaluation Logs</CardTitle>
                        <CardDescription>
                            Access the detailed logs for this evaluation job
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <LogViewerButton logPath={job.log_path} />
                        <p className="text-xs text-muted-foreground mt-2">
                            Logs are hosted on S3 and will open in a new tab.
                            The link expires after 1 hour for security.
                        </p>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}