import SwiftUI
import Foundation
import UIKit
import WebKit
import CryptoKit
import UniformTypeIdentifiers

private enum AppConfig {
    static var environment: String {
        Bundle.main.object(forInfoDictionaryKey: "DATTA_GURU_APP_ENV") as? String ?? "unknown"
    }

    static var baseURL: URL? {
        let configured = Bundle.main.object(forInfoDictionaryKey: "DATTA_GURU_BASE_URL") as? String
        let value = configured?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
        guard let url = URL(string: value),
              url.scheme == "https",
              url.host != nil,
              url.path.isEmpty || url.path == "/",
              url.query == nil,
              url.fragment == nil else { return nil }
        return url
    }

    static var contactURL: URL? {
        baseURL?.appending(path: "contact.html")
    }

    static var reviewsURL: URL? {
        baseURL?.appending(path: "api/reviews")
    }

    static var newsURL: URL? {
        baseURL?.appending(path: "api/cyber-news")
    }
}

private let brandNavy = Color(red: 30.0 / 255.0, green: 58.0 / 255.0, blue: 95.0 / 255.0)

@main
struct DattaGuruTechSolutionApp: App {
    var body: some Scene {
        WindowGroup {
            RootView()
                .tint(brandNavy)
        }
    }
}

private enum AppTab: Hashable {
    case home
    case services
    case company
    case more
    case contact
}

private struct Service: Identifiable, Hashable {
    let title: String
    let summary: String
    let why: String
    let how: String

    var id: String { title }
}

private let services: [Service] = [
    Service(title: "IT Infrastructure Management", summary: "Coordinated operation and support for business systems, data centers, hardware, and planned infrastructure improvements.", why: "Reliable infrastructure helps reduce avoidable disruption and gives teams a clear path for maintaining and improving essential systems.", how: "We review your environment and priorities, agree the scope, then coordinate support and improvement work with your team."),
    Service(title: "Networking", summary: "Planning, deployment, and operational support for networks that connect users, sites, and systems.", why: "Stable network connections help people access business applications and communicate reliably across locations.", how: "We assess your sites and connectivity needs, then agree a practical plan for implementation or ongoing support."),
    Service(title: "Cybersecurity Solutions", summary: "Advisory and assessment planning to identify security gaps, strengthen defenses, and prioritize remediation.", why: "Understanding security risks helps organizations make informed decisions to protect their systems, information, and operations.", how: "We discuss your objectives, define an authorized scope, and provide findings with practical remediation guidance."),
    Service(title: "IT Audit & GRC", summary: "Guidance on IT controls, governance, risk management, audit readiness, and compliance preparation.", why: "Clear controls and documented practices help teams understand responsibilities, address gaps, and prepare for relevant reviews.", how: "We clarify your objectives, review existing practices, and identify actions aligned with your requirements and risk priorities."),
    Service(title: "Hardware Maintenance", summary: "Diagnostics, maintenance coordination, and lifecycle planning for servers and network equipment.", why: "Regular attention can surface equipment issues earlier and help organizations plan repairs or replacements before disruption grows.", how: "We review equipment and support needs, then coordinate agreed repairs, upkeep, or replacement planning."),
    Service(title: "Software Installation & Licensing", summary: "Installation and configuration of business software, with coordination for customer-provided licenses.", why: "A planned setup helps software work with your environment and ensures licensing responsibilities are considered before deployment.", how: "We confirm system requirements and license responsibilities, agree implementation steps, then coordinate the installation."),
    Service(title: "Data Center Operations Maintenance", summary: "Routine operational checks, maintenance planning, and issue coordination for data-center infrastructure.", why: "Consistent oversight helps teams spot operational concerns and maintain dependable systems that support business services.", how: "We review operating requirements, agree maintenance activities and access procedures, and coordinate approved work."),
    Service(title: "Cloud Computing", summary: "Advisory and migration planning for workloads on AWS, Google Cloud, and Microsoft Azure.", why: "A considered cloud approach helps align workloads with business needs while accounting for security, reliability, and ongoing costs.", how: "We review your infrastructure, workloads, and goals, then outline cloud options and a migration or support approach."),
    Service(title: "Remote Support Assistance", summary: "Helpdesk and engineering assistance delivered remotely using customer-approved access and support channels.", why: "Remote help can resolve many technical issues without waiting for an on-site visit, supporting teams across different locations.", how: "We agree supported systems, secure access, contact channels, and escalation expectations before assisting remotely."),
    Service(title: "Annual Maintenance Contracts", summary: "A planned schedule of maintenance and support activities defined for an agreed service period and scope.", why: "An agreed plan clarifies responsibilities and helps organizations schedule upkeep; the right coverage depends on each environment.", how: "We review covered systems and priorities, then document maintenance activities, responsibilities, and service expectations.")
]

private struct FAQ: Identifiable {
    let question: String
    let answer: String

    var id: String { question }
}

private let faqs: [FAQ] = [
    FAQ(question: "How do you scope a project?", answer: "We discuss your requirements, current environment, constraints, and desired outcomes. Scope, responsibilities, timeline, and cost are confirmed in a written proposal."),
    FAQ(question: "How quickly can technical staff be deployed?", answer: "Availability and start dates depend on the role, location, and agreed requirements. We confirm timelines after reviewing the request."),
    FAQ(question: "Are your services backed by service-level agreements?", answer: "Service levels, response targets, coverage hours, and escalation paths can be defined in a written agreement when applicable. They are not guaranteed unless included in the agreed contract."),
    FAQ(question: "What cybersecurity and compliance frameworks do you assist with?", answer: "Our advisory may cover security readiness, remediation planning, control documentation, ISO 27001 implementation support, and privacy readiness. Certification and independent attestations require appropriately authorized or accredited providers."),
    FAQ(question: "Do you offer customized Annual Maintenance Contracts?", answer: "Maintenance scope can be planned for systems and equipment based on the environment, coverage needs, and agreed responsibilities."),
    FAQ(question: "How is project cost estimated?", answer: "Estimates depend on scope, requirements, delivery timelines, and any third-party products or services. Contact us for a tailored proposal.")
]

private struct SecurityTier: Identifiable {
    let name: String
    let features: [String]

    var id: String { name }
}

private struct FileScanResult {
    let name: String
    let sizeBytes: Int
    let sha256: String
    let warnings: [String]
}

private let securityTiers: [SecurityTier] = [
    SecurityTier(name: "Basic", features: ["On-demand checks of user-selected files", "Clear scan results and guidance"]),
    SecurityTier(name: "Silver", features: ["Batch selection of supported files", "Session scan history"]),
    SecurityTier(name: "Gold", features: ["Exportable scan reports", "Shareable evidence for a support request"]),
    SecurityTier(name: "Platinum", features: ["Organization readiness checklist", "Priority support request and deployment guidance"])
]

private struct RootView: View {
    @State private var selectedTab: AppTab = .home
    @State private var splashVisible = true
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        ZStack {
            TabView(selection: $selectedTab) {
                NavigationStack {
                    HomeView(selectedTab: $selectedTab)
                }
                .tabItem { Label("Home", systemImage: "house") }
                .tag(AppTab.home)

                NavigationStack {
                    ServicesView()
                }
                .tabItem { Label("Services", systemImage: "square.grid.2x2") }
                .tag(AppTab.services)

                NavigationStack {
                    CompanyView()
                }
                .tabItem { Label("Company", systemImage: "building.2") }
                .tag(AppTab.company)

                NavigationStack {
                    MoreView()
                }
                .tabItem { Label("More", systemImage: "ellipsis") }
                .tag(AppTab.more)

                NavigationStack {
                    ContactView()
                }
                .tabItem { Label("Contact", systemImage: "envelope") }
                .tag(AppTab.contact)
            }

            if splashVisible {
                SplashView()
                    .transition(.opacity.combined(with: reduceMotion ? .identity : .scale(scale: 0.96)))
                    .zIndex(1)
            }
        }
        .task {
            try? await Task.sleep(for: .milliseconds(1_450))
            if reduceMotion {
                splashVisible = false
            } else {
                withAnimation(.easeOut(duration: 0.45)) {
                    splashVisible = false
                }
            }
        }
    }
}

private struct SplashView: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var logoPulsing = false

    var body: some View {
        ZStack {
            LinearGradient(
                colors: [Color(red: 16.0 / 255.0, green: 41.0 / 255.0, blue: 67.0 / 255.0), brandNavy, Color(red: 49.0 / 255.0, green: 92.0 / 255.0, blue: 125.0 / 255.0)],
                startPoint: .top,
                endPoint: .bottom
            )
            VStack(spacing: 16) {
                Image("BrandLogo")
                    .resizable()
                    .scaledToFit()
                    .frame(width: 190, height: 190)
                    .padding(20)
                    .background(.white.opacity(0.08), in: Circle())
                    .overlay(Circle().stroke(Color(red: 216.0 / 255.0, green: 182.0 / 255.0, blue: 90.0 / 255.0).opacity(0.8), lineWidth: 2))
                    .scaleEffect(reduceMotion ? 1 : (logoPulsing ? 1.04 : 0.96))
                    .accessibilityLabel("Datta Guru Tech Solution logo")
                Text("Datta Guru Tech")
                    .font(.title2.bold())
                    .foregroundStyle(.white)
                Text("Technology support for your business")
                    .font(.subheadline)
                    .foregroundStyle(.white.opacity(0.82))
                if reduceMotion {
                    Capsule()
                        .fill(Color(red: 216.0 / 255.0, green: 182.0 / 255.0, blue: 90.0 / 255.0))
                        .frame(width: 42, height: 3)
                        .padding(.top, 4)
                } else {
                    ProgressView()
                        .tint(Color(red: 216.0 / 255.0, green: 182.0 / 255.0, blue: 90.0 / 255.0))
                        .padding(.top, 4)
                }
            }
        }
        .ignoresSafeArea()
        .onAppear {
            guard !reduceMotion else { return }
            withAnimation(.easeInOut(duration: 1.05).repeatForever(autoreverses: true)) {
                logoPulsing = true
            }
        }
    }
}

private struct HomeView: View {
    @Binding var selectedTab: AppTab
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var contentVisible = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                Image("BrandLogo")
                    .resizable()
                    .scaledToFit()
                    .frame(maxWidth: .infinity)
                    .frame(height: 190)
                    .accessibilityLabel("Datta Guru Tech Solution logo")
                Text("DATTA GURU TECH SOLUTION")
                    .font(.subheadline.weight(.bold))
                    .foregroundStyle(brandNavy)
                Text("Technology support for your business")
                    .font(.largeTitle.bold())
                Text("Practical IT infrastructure, cybersecurity advisory, governance, cloud, and support services.")
                    .font(.body)
                NavigationLink {
                    ServicesView()
                } label: {
                    Label("Explore services", systemImage: "arrow.right")
                        .frame(maxWidth: .infinity)
                }
                .buttonStyle(.borderedProminent)
                Button {
                    selectedTab = .contact
                } label: {
                    Label("Request a consultation", systemImage: "envelope")
                        .frame(maxWidth: .infinity)
                }
                .buttonStyle(.bordered)
                InfoPanel(title: "Our approach", text: "We understand your requirements, agree a clear scope, and coordinate practical work with your team. Deliverables, timelines, and service expectations are confirmed in writing.")
            }
            .padding()
        }
        .navigationTitle("Datta Guru Tech")
        .opacity(contentVisible || reduceMotion ? 1 : 0)
        .offset(y: contentVisible || reduceMotion ? 0 : 12)
        .animation(reduceMotion ? nil : .easeOut(duration: 0.55), value: contentVisible)
        .onAppear { contentVisible = true }
    }
}

private struct ServicesView: View {
    var body: some View {
        List(services) { service in
            NavigationLink(value: service) {
                VStack(alignment: .leading, spacing: 5) {
                    Text(service.title).font(.headline)
                    Text(service.summary).font(.subheadline).foregroundStyle(.secondary).lineLimit(3)
                }
                .padding(.vertical, 4)
            }
        }
        .navigationTitle("Our Services")
        .navigationDestination(for: Service.self) { ServiceDetailView(service: $0) }
    }
}

private struct ServiceDetailView: View {
    let service: Service

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                Text(service.title).font(.largeTitle.bold())
                InfoPanel(title: "What it is", text: service.summary)
                InfoPanel(title: "Why it matters", text: service.why)
                InfoPanel(title: "How it works", text: service.how)
                Text("Deliverables, access, timelines, and service expectations are agreed before work begins.")
                    .font(.footnote)
                    .foregroundStyle(.secondary)
            }
            .padding()
        }
        .navigationTitle("Service")
        .navigationBarTitleDisplayMode(.inline)
    }
}

private struct CompanyView: View {
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                Text("Our Company & Leadership").font(.largeTitle.bold())
                InfoPanel(title: "Build environment", text: AppConfig.environment)
                InfoPanel(title: "About us", text: "Datta Guru Tech Solution supports organizations with IT infrastructure, cybersecurity advisory, governance, cloud, and technical support services.")
                InfoPanel(title: "Founder", text: "Shashank Deshpande has 15+ years of experience supporting enterprise systems and SAP environments, including network administration, system hardening, and vulnerability-management planning.")
                InfoPanel(title: "Our approach", text: "Practical engineering, security-conscious delivery, and clear written agreement on responsibilities, timelines, service levels, and costs.")
                InfoPanel(title: "Office", text: "407/408, A-Wing, Sagar Tech Plaza, Andheri Kurla Road, Sakinaka, Andheri (East), Mumbai 400072")
            }
            .padding()
        }
        .navigationTitle("Company")
    }
}

private struct MoreView: View {
    var body: some View {
        List {
            NavigationLink {
                CybersecurityNewsView()
            } label: {
                Label("Cybersecurity News", systemImage: "newspaper")
            }
            NavigationLink {
                SecurityView()
            } label: {
                Label("Mobile Security", systemImage: "checkmark.shield")
            }
            NavigationLink {
                FAQView()
            } label: {
                Label("Frequently Asked Questions", systemImage: "questionmark.circle")
            }
            NavigationLink {
                ReviewsView()
            } label: {
                Label("Client Reviews", systemImage: "star")
            }
            NavigationLink {
                PrivacyView()
            } label: {
                Label("Privacy Notice", systemImage: "hand.raised")
            }
        }
        .navigationTitle("More")
    }
}

private struct SecurityView: View {
    @State private var showingFileImporter = false
    @State private var scanResults: [FileScanResult] = []
    @State private var scanHistory: [FileScanResult] = []
    @State private var scanError: String?
    @State private var actionMessage: String?

    private var reportText: String {
        scanResults.map { result in
            "\(result.name)\nSize: \(result.sizeBytes) bytes\nSHA-256: \(result.sha256)\nWarnings: \(result.warnings.isEmpty ? "None detected locally" : result.warnings.joined(separator: " | "))"
        }.joined(separator: "\n\n")
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                Text("Free file safety scanner")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                InfoPanel(
                    title: "Choose file(s) to check",
                    text: "Basic checks one file; Silver can check a batch and keep the results in this session. The scanner calculates SHA-256 fingerprints and flags file types that commonly require extra care. It does not scan every installed app or prove that a file is safe."
                )
                Button("Choose file(s) to scan") {
                    showingFileImporter = true
                }
                .buttonStyle(.borderedProminent)
                if let scanError {
                    Text(scanError).foregroundStyle(.red)
                }
                if !scanResults.isEmpty {
                    InfoPanel(title: "Silver batch scan", text: "\(scanResults.count) file\(scanResults.count == 1 ? "" : "s") checked. \(scanHistory.count) result\(scanHistory.count == 1 ? "" : "s") are retained in this session.")
                    ForEach(scanResults, id: \.name) { result in
                        InfoPanel(title: "\(result.name) · \(result.sizeBytes) bytes", text: "SHA-256: \(result.sha256)")
                        ForEach(result.warnings, id: \.self) { warning in
                            InfoPanel(title: "Review recommended", text: warning)
                        }
                    }
                    ShareLink(item: "Datta Guru Tech file scan report\n\n\(reportText)\n\nThis is not a malware verdict.", subject: Text("Datta Guru Tech file scan report")) {
                        Label("Export Gold scan report", systemImage: "square.and.arrow.up")
                    }
                    .buttonStyle(.bordered)
                }
                if let actionMessage {
                    Text(actionMessage).foregroundStyle(brandNavy)
                }
                if let contactURL = AppConfig.contactURL {
                    Link("Platinum organization support", destination: contactURL)
                        .font(.headline)
                } else {
                    Text("Configure the environment website URL to request Platinum organization support.")
                        .foregroundStyle(.secondary)
                }
                InfoPanel(
                    title: "Free built-in iPhone protection",
                    text: "iOS includes system security protections, but third-party apps cannot inspect other installed apps or run an antivirus scan across the device. This app cannot see or report your iPhone’s security status."
                )
                InfoPanel(
                    title: "Review device settings",
                    text: "Install the latest iOS updates in Settings → General → Software Update. Review Settings → General → VPN & Device Management for configuration profiles you do not recognize. On organization-managed devices, ask your administrator before changing a profile."
                )
                Link("Read Apple Platform Security guidance", destination: URL(string: "https://support.apple.com/guide/security/welcome/web")!)
                    .font(.headline)
                ForEach(securityTiers) { tier in
                    VStack(alignment: .leading, spacing: 10) {
                        Text(tier.name).font(.title2.bold()).foregroundStyle(brandNavy)
                        ForEach(tier.features, id: \.self) { feature in
                            Label(feature, systemImage: "checkmark.circle")
                                .font(.subheadline)
                        }
                        Text(tier.name == "Basic" ? "Available now · free" : tier.name == "Silver" || tier.name == "Gold" ? "Available in this app · local only" : "Organization setup · requires agreed service and backend")
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(16)
                    .background(Color(uiColor: .secondarySystemBackground), in: RoundedRectangle(cornerRadius: 14))
                }
            }
            .padding()
        }
        .navigationTitle("Mobile Security")
        .fileImporter(isPresented: $showingFileImporter, allowedContentTypes: [.item], allowsMultipleSelection: true) { result in
            switch result {
            case .success(let urls):
                do {
                    let results = try urls.map { try scanSelectedFile(url: $0) }
                    scanResults = results
                    scanHistory = Array((results + scanHistory).prefix(20))
                    scanError = nil
                    actionMessage = nil
                } catch {
                    scanResults = []
                    scanError = error.localizedDescription
                }
            case .failure(let error):
                scanError = error.localizedDescription
            }
        }
    }
}

private func scanSelectedFile(url: URL) throws -> FileScanResult {
    let accessed = url.startAccessingSecurityScopedResource()
    defer { if accessed { url.stopAccessingSecurityScopedResource() } }
    let data = try Data(contentsOf: url, options: [.mappedIfSafe])
    let extensionName = url.pathExtension.lowercased()
    let riskyExtensions = ["apk", "exe", "msi", "bat", "cmd", "scr", "js", "vbs", "ps1", "jar", "dmg", "pkg", "sh", "docm", "xlsm"]
    let warnings = riskyExtensions.contains(extensionName)
        ? ["This file type can execute code or contain active content. Open it only if you trust the source."]
        : []
    let digest = SHA256.hash(data: data).map { String(format: "%02x", $0) }.joined()
    return FileScanResult(name: url.lastPathComponent, sizeBytes: data.count, sha256: digest, warnings: warnings)
}

private struct FAQView: View {
    var body: some View {
        List(faqs) { faq in
            DisclosureGroup(faq.question) {
                Text(faq.answer)
                    .padding(.vertical, 6)
            }
        }
        .navigationTitle("FAQs")
    }
}

private struct NewsArticle: Decodable, Identifiable {
    let title: String
    let url: URL
    let source: String
    let region: String
    let publishedAt: String?

    var id: String { url.absoluteString }
}

private struct NewsSource: Decodable {
    let available: Bool
}

private struct NewsResponse: Decodable {
    let articles: [NewsArticle]
    let sources: [NewsSource]
}

@MainActor
private final class CybersecurityNewsModel: ObservableObject {
    enum State {
        case loading
        case loaded([NewsArticle], Int)
        case failed(String)
    }

    @Published private(set) var state: State = .loading

    func load() async {
        state = .loading
        do {
            guard let newsURL = AppConfig.newsURL else {
                state = .failed("Set DATTA_GURU_BASE_URL to the live website address in the app build settings.")
                return
            }
            var request = URLRequest(url: newsURL)
            request.timeoutInterval = 15
            request.setValue("application/json", forHTTPHeaderField: "Accept")
            let (data, response) = try await URLSession.shared.data(for: request)
            guard let httpResponse = response as? HTTPURLResponse,
                  (200..<300).contains(httpResponse.statusCode) else {
                state = .failed("Cybersecurity news is temporarily unavailable.")
                return
            }
            let result = try JSONDecoder().decode(NewsResponse.self, from: data)
            state = .loaded(result.articles, result.sources.filter(\.available).count)
        } catch is DecodingError {
            state = .failed("Cybersecurity news could not be read. Please try again later.")
        } catch {
            state = .failed("Cybersecurity news is temporarily unavailable. Check your connection and try again.")
        }
    }
}

private struct CybersecurityNewsView: View {
    @StateObject private var model = CybersecurityNewsModel()

    var body: some View {
        Group {
            switch model.state {
            case .loading:
                ProgressView("Loading news…")
            case .failed(let message):
                EmptyStateView(title: "News unavailable", message: message, buttonTitle: "Try again", action: { Task { await model.load() } })
            case .loaded(let articles, _) where articles.isEmpty:
                EmptyStateView(title: "No news available", message: "No articles are available right now. Please try again later.", buttonTitle: "Refresh", action: { Task { await model.load() } })
            case .loaded(let articles, let sourceCount):
                List {
                    Section {
                        Text("Current updates from global publishers and national cyber security organisations across North America, Europe, the United Kingdom, Asia-Pacific, and Australia.")
                            .font(.subheadline)
                    }
                    Section("\(sourceCount) sources available") {
                        ForEach(articles) { article in
                            Link(destination: article.url) {
                                VStack(alignment: .leading, spacing: 5) {
                                    Text("\(article.source) · \(article.region)")
                                        .font(.caption)
                                        .foregroundStyle(.secondary)
                                    Text(article.title)
                                        .font(.headline)
                                }
                                .padding(.vertical, 4)
                            }
                        }
                    }
                    Section {
                        Text("News links open the original publisher. Verify important details with the source and your security team.")
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                    }
                }
            }
        }
        .navigationTitle("Cybersecurity News")
        .task { await model.load() }
    }
}

private struct PrivacyView: View {
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                Text("Privacy Notice").font(.largeTitle.bold())
                Text("The consultation form collects the details you provide so the team can respond to your enquiry. Do not include passwords or sensitive system details.")
                Text("Your details are processed and stored for enquiry management as described in the website privacy notice. Consent is requested before submission.")
                if let baseURL = AppConfig.baseURL {
                    Link("Read the full privacy notice", destination: baseURL.appending(path: "privacy.html"))
                        .font(.headline)
                }
            }
            .padding()
        }
        .navigationTitle("Privacy")
    }
}

private struct Review: Decodable, Identifiable {
    let id: String
    let name: String
    let company: String?
    let rating: Int
    let comment: String
}

private struct ReviewResponse: Decodable {
    let ok: Bool
    let reviews: [Review]
}

@MainActor
private final class ReviewsModel: ObservableObject {
    enum State {
        case loading
        case loaded([Review])
        case failed(String)
    }

    @Published private(set) var state: State = .loading

    func load() async {
        state = .loading
        do {
            guard let reviewsURL = AppConfig.reviewsURL else {
                state = .failed("Set DATTA_GURU_BASE_URL to the live website address in the app build settings.")
                return
            }
            var request = URLRequest(url: reviewsURL)
            request.timeoutInterval = 15
            request.setValue("application/json", forHTTPHeaderField: "Accept")
            let (data, response) = try await URLSession.shared.data(for: request)
            guard let httpResponse = response as? HTTPURLResponse,
                  (200..<300).contains(httpResponse.statusCode) else {
                state = .failed("Client reviews are temporarily unavailable.")
                return
            }
            let result = try JSONDecoder().decode(ReviewResponse.self, from: data)
            state = result.ok ? .loaded(result.reviews) : .failed("Client reviews are temporarily unavailable.")
        } catch is DecodingError {
            state = .failed("Client reviews could not be read. Please try again later.")
        } catch {
            state = .failed("Client reviews are temporarily unavailable. Check your connection and try again.")
        }
    }
}

private struct ReviewsView: View {
    @StateObject private var model = ReviewsModel()

    var body: some View {
        Group {
            switch model.state {
            case .loading:
                ProgressView("Loading reviews…")
            case .failed(let message):
                EmptyStateView(
                    title: "Reviews unavailable",
                    message: message,
                    buttonTitle: "Try again",
                    action: { Task { await model.load() } }
                )
            case .loaded(let reviews) where reviews.isEmpty:
                EmptyStateView(title: "No approved reviews yet", message: "There are no reviews approved for publication yet.", systemImage: "star")
            case .loaded(let reviews):
                List(reviews) { review in
                    VStack(alignment: .leading, spacing: 8) {
                        Text(review.name + (review.company.map { " · \($0)" } ?? ""))
                            .font(.headline)
                        Text(String(repeating: "★", count: max(0, min(review.rating, 5))))
                            .foregroundStyle(.orange)
                        Text(review.comment)
                    }
                    .padding(.vertical, 6)
                }
            }
        }
        .navigationTitle("Client Reviews")
        .task { await model.load() }
    }
}

private struct ContactView: View {
    @State private var loadError: String?
    @State private var reloadID = UUID()

    var body: some View {
        VStack(spacing: 0) {
            if let loadError {
                EmptyStateView(
                    title: "Contact form unavailable",
                    message: loadError,
                    buttonTitle: "Reload form",
                    action: {
                        self.loadError = nil
                        reloadID = UUID()
                    }
                ).frame(maxHeight: 180)
            }
            if let contactURL = AppConfig.contactURL {
                ContactWebView(url: contactURL, loadError: $loadError)
                    .id(reloadID)
            } else {
                EmptyStateView(
                    title: "Website URL not configured",
                    message: "Set the HTTPS website origin for the \(AppConfig.environment) environment in its Local.xcconfig build settings."
                )
            }
        }
        .navigationTitle("Contact")
    }
}

private struct ContactWebView: UIViewRepresentable {
    let url: URL
    @Binding var loadError: String?

    func makeCoordinator() -> Coordinator {
        Coordinator(baseHost: url.host ?? "", loadError: $loadError)
    }

    func makeUIView(context: Context) -> WKWebView {
        let webView = WKWebView(frame: .zero)
        webView.navigationDelegate = context.coordinator
        webView.load(URLRequest(url: url))
        return webView
    }

    func updateUIView(_ webView: WKWebView, context: Context) {
        if webView.url == nil {
            webView.load(URLRequest(url: url))
        }
    }

    final class Coordinator: NSObject, WKNavigationDelegate {
        private let baseHost: String
        private var loadError: Binding<String?>

        init(baseHost: String, loadError: Binding<String?>) {
            self.baseHost = baseHost
            self.loadError = loadError
        }

        func webView(
            _ webView: WKWebView,
            decidePolicyFor navigationAction: WKNavigationAction,
            decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
        ) {
            guard let target = navigationAction.request.url else {
                decisionHandler(.cancel)
                return
            }
            if target.scheme == "https", target.host == baseHost {
                decisionHandler(.allow)
                return
            }
            if target.scheme == "tel" || target.scheme == "mailto" {
                UIApplication.shared.open(target)
            } else if target.scheme == "https" {
                UIApplication.shared.open(target)
            }
            decisionHandler(.cancel)
        }

        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
            loadError.wrappedValue = "The contact form could not be loaded. Check your connection and try again."
        }

        func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
            loadError.wrappedValue = "The contact form could not be loaded. Check your connection and try again."
        }
    }
}

private struct EmptyStateView: View {
    let title: String
    let message: String
    var systemImage = "info.circle"
    var buttonTitle: String? = nil
    var action: (() -> Void)? = nil

    var body: some View {
        VStack(spacing: 10) {
            Image(systemName: systemImage)
                .font(.largeTitle)
                .foregroundStyle(brandNavy)
            Text(title).font(.headline)
            Text(message).font(.subheadline).foregroundStyle(.secondary).multilineTextAlignment(.center)
            if let buttonTitle, let action {
                Button(buttonTitle, action: action).buttonStyle(.borderedProminent)
            }
        }
        .padding(24)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}

private struct InfoPanel: View {
    let title: String
    let text: String

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(title).font(.headline).foregroundStyle(brandNavy)
            Text(text)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(16)
        .background(Color(uiColor: .secondarySystemBackground), in: RoundedRectangle(cornerRadius: 14))
    }
}
