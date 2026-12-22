package com.servify.config;

import com.servify.entity.*;
import com.servify.repository.*;
import com.servify.util.GeoHelper;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final ServiceCategoryRepository categoryRepo;
    private final UserRepository userRepo;
    private final ProviderProfileRepository providerRepo;
    private final BookingRepository bookingRepo;
    private final ReviewRepository reviewRepo;
    private final ComplaintRepository complaintRepo;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
        ServiceCategoryRepository categoryRepo,
        UserRepository userRepo,
        ProviderProfileRepository providerRepo,
        BookingRepository bookingRepo,
        ReviewRepository reviewRepo,
        ComplaintRepository complaintRepo,
        PasswordEncoder passwordEncoder
    ) {
        this.categoryRepo = categoryRepo;
        this.userRepo = userRepo;
        this.providerRepo = providerRepo;
        this.bookingRepo = bookingRepo;
        this.reviewRepo = reviewRepo;
        this.complaintRepo = complaintRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (categoryRepo.count() > 0) {
            // Ensure previously seeded Phase 5 accounts get a valid BCrypt Password@123 hash
            List<User> legacyUsers = userRepo.findAll();
            for (User u : legacyUsers) {
                if ("demo_hash_phase5".equals(u.getPasswordHash()) || "pending_phase6_hash".equals(u.getPasswordHash())) {
                    u.setPasswordHash(passwordEncoder.encode("Password@123"));
                    userRepo.save(u);
                }
            }
            // Backfill missing coordinates on existing provider records from earlier phases
            for (ProviderProfile existing : providerRepo.findAll()) {
                if (existing.getLatitude() == null || existing.getLongitude() == null) {
                    double[] coords = GeoHelper.resolveCoordinates(existing.getServiceCity(), existing.getServiceArea());
                    existing.setLatitude(coords[0]);
                    existing.setLongitude(coords[1]);
                    providerRepo.save(existing);
                }
            }
            return;
        }

        List<ServiceCategory> categories = List.of(
            cat("home-repairs", "Home Repairs", "Home", "General handyman, door locks, drilling, and wall mounting.", 1, 340),
            cat("electrical", "Electrical", "Zap", "Wiring, MCB repair, ceiling fans, switches, and inverter setup.", 2, 410),
            cat("plumbing", "Plumbing", "Wrench", "Pipe leakages, tap installation, bathroom fittings, and tank cleaning.", 3, 295),
            cat("carpentry", "Carpentry", "Hammer", "Furniture repair, modular kitchen hinges, and custom woodwork.", 4, 215),
            cat("painting", "Painting", "PaintRoller", "Interior/exterior wall painting, waterproofing, and texture finish.", 5, 180),
            cat("cleaning", "Cleaning", "Sparkles", "Deep home cleaning, sofa/carpet shampooing, and kitchen sanitization.", 6, 260),
            cat("mechanic", "Mechanic", "Car", "Doorstep bike/car servicing, battery jumpstart, and puncture help.", 7, 190),
            cat("ac-repair", "AC Repair", "Wind", "AC gas refilling, jet pump servicing, installation, and uninstallation.", 8, 230),
            cat("tech-support", "Tech Support", "Laptop", "Laptop repair, Wi-Fi router setup, CCTV installation, and OS setup.", 9, 165),
            cat("tutors", "Tutors", "GraduationCap", "Home & online tutors for school, engineering, and competitive exams.", 10, 125),
            cat("packers-movers", "Packers & Movers", "Truck", "Safe home shifting, packing, loading, and intercity relocation.", 11, 95)
        );
        categoryRepo.saveAll(categories);

        User customer = saveUser("Anusha Reddy", "anusha@servify.in", "+91 98480 00001", User.Role.ROLE_CUSTOMER, "Vijayawada");
        saveUser("Admin Officer", "admin@servify.in", "+91 98480 00002", User.Role.ROLE_ADMIN, "Vijayawada");

        ProviderProfile ramesh = createProvider(
            "Ramesh Kumar", "ramesh@servify.in", "+91 98480 11223",
            "Plumbing", 5, 300, "Vijayawada", "Benz Circle", true, true, true, 4.8, 1200,
            "https://images.unsplash.com/photo-1581578731548-c6464d3b6952?auto=format&fit=crop&w=800&q=80",
            "Certified master plumber specializing in concealed pipe leaks, bathroom fittings, motor pumps, and overhead tank maintenance.",
            List.of(
                new String[]{"Tap & Mixer Installation", "250", "45 mins"},
                new String[]{"Pipe Leakage Inspection & Fix", "300", "1 hr"},
                new String[]{"Water Motor & Tank Servicing", "450", "1.5 hrs"}
            )
        );

        ProviderProfile suresh = createProvider(
            "Suresh Electricals", "suresh@servify.in", "+91 98480 33445",
            "Electrical", 7, 250, "Vijayawada", "Patamata", true, true, true, 4.7, 856,
            "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80",
            "Licensed residential & commercial electrician with 7+ years of experience in MCB panels, inverter wiring, and fault diagnosis.",
            List.of(
                new String[]{"Ceiling Fan / Light Installation", "200", "40 mins"},
                new String[]{"MCB & Short Circuit Repair", "250", "1 hr"},
                new String[]{"Inverter & UPS Setup", "500", "2 hrs"}
            )
        );

        ProviderProfile mahesh = createProvider(
            "Mahesh Carpenter", "mahesh@servify.in", "+91 98480 55667",
            "Carpentry", 6, 350, "Vijayawada", "Gurunanak Colony", true, true, false, 4.9, 732,
            "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80",
            "Skilled furniture craftsman for door alignment, wardrobe sliding channels, modular kitchen hinges, and custom shelving.",
            List.of(
                new String[]{"Door Lock & Hinge Repair", "300", "1 hr"},
                new String[]{"Wardrobe & Modular Assembly", "350", "1 hr"}
            )
        );

        createProvider(
            "Lakshmi Clean Services", "lakshmi@servify.in", "+91 98480 77889",
            "Cleaning", 4, 200, "Vijayawada", "Moghalrajpuram", true, true, false, 4.8, 421,
            "https://images.unsplash.com/photo-1581578017093-cd30fce4eeb7?auto=format&fit=crop&w=800&q=80",
            "Eco-friendly home deep cleaning, bathroom descaling, kitchen grease removal, and move-in sanitization for newcomers.",
            List.of(
                new String[]{"1BHK / 2BHK Move-In Deep Clean", "999", "3 hrs"},
                new String[]{"Kitchen & Bathroom Sanitization", "200", "1 hr"}
            )
        );

        createProvider(
            "Arjun CoolTech AC Care", "arjun@servify.in", "+91 98480 99001",
            "AC Repair", 8, 400, "Hyderabad", "Madhapur", true, true, true, 4.9, 610,
            "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=800&q=80",
            "Split & window AC jet servicing, copper piping, PCB repair, and R32/R410 gas refilling.",
            List.of(
                new String[]{"Foam-Jet AC Service", "499", "1 hr"},
                new String[]{"AC Gas Refill & Leak Check", "400", "1 hr"}
            )
        );

        createProvider(
            "Vikram AutoAssist", "vikram@servify.in", "+91 98480 22446",
            "Mechanic", 6, 280, "Visakhapatnam", "MVP Colony", true, false, true, 4.6, 318,
            "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=800&q=80",
            "Doorstep car & two-wheeler diagnostics, battery replacement, oil change, and roadside breakdown assistance.",
            List.<String[]>of(new String[]{"Doorstep Car Inspection & Jumpstart", "280", "1 hr"})
        );

        createProvider(
            "Kiran ColorCraft Painters", "kiran@servify.in", "+91 98480 66554",
            "Painting", 9, 350, "Bengaluru", "Indiranagar", true, true, false, 4.8, 512,
            "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=800&q=80",
            "Clean interior emulsion, texture walls, rental move-out repainting, and damp-proof waterproofing.",
            List.<String[]>of(new String[]{"Room Repainting Consultation & Quote", "350", "1 hr"})
        );

        createProvider(
            "Sri Sai Packers & Movers", "srisai@servify.in", "+91 98480 88776",
            "Packers & Movers", 10, 550, "Vijayawada", "Auto Nagar", true, true, false, 4.7, 940,
            "https://images.unsplash.com/photo-1600518464441-91547738162a?auto=format&fit=crop&w=800&q=80",
            "Damage-free household shifting, bubble-wrap packing, and furniture reassembly for city newcomers.",
            List.<String[]>of(new String[]{"1BHK Local Shifting Survey", "550", "1 hr"})
        );

        bookingRepo.saveAll(List.of(
            booking("BK-1042", customer, ramesh, "Pipe Leakage Inspection & Fix", "2026-12-20", "10:30 AM", "Vijayawada", "Flat 302, Sai Residency, Benz Circle", 300, Booking.Status.ACCEPTED),
            booking("BK-1038", customer, suresh, "MCB & Short Circuit Repair", "2026-12-15", "04:00 PM", "Vijayawada", "Plot 14, Patamata", 250, Booking.Status.COMPLETED),
            booking("BK-1045", customer, mahesh, "Wardrobe & Modular Assembly", "2026-12-22", "11:00 AM", "Vijayawada", "Flat 302, Sai Residency, Benz Circle", 350, Booking.Status.PENDING)
        ));

        reviewRepo.saveAll(List.of(
            review(ramesh, "Anusha Reddy", 5, "Arrived within 30 minutes near Benz Circle and fixed our kitchen sink neatly."),
            review(suresh, "Deepak Varma", 5, "Fixed a tripping MCB issue quickly. Transparent pricing and polite behaviour."),
            review(mahesh, "Meghana Rao", 5, "Rebuilt our wardrobe drawer channels cleanly. Looks brand new!")
        ));

        complaintRepo.saveAll(List.of(
            complaint("CMP-204", "Sandeep K.", "QuickFix Repairs", "Delayed arrival by 45 minutes"),
            complaint("CMP-201", "Neha M.", "Sri Sai Packers & Movers", "Extra packing tape charge requested on site")
        ));
    }

    private ServiceCategory cat(String slug, String name, String icon, String desc, int order, int count) {
        ServiceCategory c = new ServiceCategory();
        c.setSlug(slug);
        c.setName(name);
        c.setIconName(icon);
        c.setDescription(desc);
        c.setDisplayOrder(order);
        c.setProvidersCount(count);
        return c;
    }

    private User saveUser(String name, String email, String phone, User.Role role, String city) {
        User u = new User();
        u.setFullName(name);
        u.setEmail(email);
        u.setPhoneNumber(phone);
        u.setPasswordHash(passwordEncoder.encode("Password@123"));
        u.setRole(role);
        u.setCity(city);
        return userRepo.save(u);
    }

    private ProviderProfile createProvider(
        String name, String email, String phone, String categoryName,
        int exp, double rate, String city, String area,
        boolean verified, boolean available, boolean emergency,
        double rating, int revCount, String image, String bio, List<String[]> items
    ) {
        User u = saveUser(name, email, phone, User.Role.ROLE_PROVIDER, city);
        ServiceCategory cat = categoryRepo.findByNameIgnoreCase(categoryName).orElseThrow();

        ProviderProfile p = new ProviderProfile();
        p.setUser(u);
        p.setBusinessName(name);
        p.setCategory(cat);
        p.setExperienceYears(exp);
        p.setHourlyRate(BigDecimal.valueOf(rate));
        p.setServiceCity(city);
        p.setServiceArea(area);
        double[] coords = GeoHelper.resolveCoordinates(city, area);
        p.setLatitude(coords[0]);
        p.setLongitude(coords[1]);
        p.setVerified(verified);
        p.setAvailable(available);
        p.setEmergency(emergency);
        p.setAverageRating(BigDecimal.valueOf(rating));
        p.setReviewCount(revCount);
        p.setImageUrl(image);
        p.setBio(bio);

        for (String[] item : items) {
            ServiceItem s = new ServiceItem();
            s.setProvider(p);
            s.setTitle(item[0]);
            s.setPrice(new BigDecimal(item[1]));
            s.setDuration(item[2]);
            p.getServices().add(s);
        }
        return providerRepo.save(p);
    }

    private Booking booking(String code, User customer, ProviderProfile p, String title, String date, String time, String city, String address, double price, Booking.Status status) {
        Booking b = new Booking();
        b.setBookingCode(code);
        b.setCustomer(customer);
        b.setCustomerName(customer.getFullName());
        b.setProvider(p);
        b.setServiceTitle(title);
        b.setBookingDate(date);
        b.setBookingTime(time);
        b.setCustomerCity(city);
        b.setCustomerAddress(address);
        b.setEstimatedCost(BigDecimal.valueOf(price));
        b.setStatus(status);
        return b;
    }

    private Review review(ProviderProfile p, String customerName, int rating, String comment) {
        Review r = new Review();
        r.setProvider(p);
        r.setCustomerName(customerName);
        r.setRating(rating);
        r.setComment(comment);
        return r;
    }

    private Complaint complaint(String code, String customer, String provider, String subject) {
        Complaint c = new Complaint();
        c.setComplaintCode(code);
        c.setCustomerName(customer);
        c.setProviderName(provider);
        c.setSubject(subject);
        return c;
    }
}
