export default function Section({ style = "", children }: { style?: string, children: React.ReactNode }) {
    return (
        <section className={`${style} w-screen relative left-1/2 right-1/2 -translate-x-1/2`}>
            <div className="container mx-auto px-4 max-w-4xl text-center">{children}</div>
        </section>
    )
    
}